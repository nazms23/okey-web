/**
 * Serverless WebRTC P2P Room Manager via PeerJS
 * Star topology: Host acts as authoritative table coordinator; Guests connect directly via 6-char room code.
 */
(function (global) {
  'use strict';

  const PEER_PREFIX = 'klasik-okey-tr-v1-';
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function generateRoomCode(len) {
    const length = len || 6;
    let out = '';
    for (let i = 0; i < length; i++) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  }

  class OkeyNetwork {
    constructor() {
      this.peer = null;
      this.role = 'offline'; // 'offline' | 'host' | 'guest'
      this.roomCode = null;
      this.hostConn = null; // used by guest
      this.guestConns = new Map(); // peerId -> DataConnection (used by host)
      this.handlers = {};
    }

    on(event, fn) {
      this.handlers[event] = fn;
    }

    emit(event, payload) {
      if (this.handlers[event]) {
        this.handlers[event](payload);
      }
    }

    destroy() {
      if (this.hostConn) {
        try { this.hostConn.close(); } catch (_) {}
        this.hostConn = null;
      }
      for (const conn of this.guestConns.values()) {
        try { conn.close(); } catch (_) {}
      }
      this.guestConns.clear();
      if (this.peer) {
        try { this.peer.destroy(); } catch (_) {}
        this.peer = null;
      }
      this.role = 'offline';
      this.roomCode = null;
    }

    createRoom(customCode) {
      return new Promise((resolve, reject) => {
        if (typeof global.Peer === 'undefined') {
          reject(new Error('PeerJS kütüphanesi yüklenemedi. İnternet bağlantınızı kontrol edin.'));
          return;
        }
        this.destroy();
        const code = (customCode || generateRoomCode(6)).toUpperCase();
        const fullPeerId = PEER_PREFIX + code;

        let settled = false;
        const peer = new global.Peer(fullPeerId, { debug: 1 });
        this.peer = peer;

        const timeout = setTimeout(() => {
          if (!settled) {
            settled = true;
            this.destroy();
            reject(new Error('P2P sinyal sunucusuna bağlanırken zaman aşımı oluştu.'));
          }
        }, 12000);

        peer.on('open', () => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          this.role = 'host';
          this.roomCode = code;
          resolve(code);
        });

        peer.on('connection', (conn) => {
          conn.on('open', () => {
            this.guestConns.set(conn.peer, conn);
            this.emit('guest_connected', { peerId: conn.peer, conn });
          });

          conn.on('data', (data) => {
            if (!data || typeof data !== 'object' || typeof data.type !== 'string') return;
            this.emit('host_received', { peerId: conn.peer, data });
          });

          conn.on('close', () => {
            this.guestConns.delete(conn.peer);
            this.emit('guest_disconnected', { peerId: conn.peer });
          });

          conn.on('error', () => {
            this.guestConns.delete(conn.peer);
            this.emit('guest_disconnected', { peerId: conn.peer });
          });
        });

        peer.on('error', (err) => {
          clearTimeout(timeout);
          if (!settled) {
            settled = true;
            if (err && err.type === 'unavailable-id') {
              // Retry once with a fresh code
              this.createRoom().then(resolve).catch(reject);
              return;
            }
            this.destroy();
            reject(new Error('Oda oluşturulamadı: ' + (err.message || err.type || 'Bilinmeyen hata')));
          } else {
            this.emit('network_error', err);
          }
        });
      });
    }

    joinRoom(rawCode, nickname, avatarId, extraMeta) {
      return new Promise((resolve, reject) => {
        if (typeof global.Peer === 'undefined') {
          reject(new Error('PeerJS kütüphanesi yüklenemedi. İnternet bağlantınızı kontrol edin.'));
          return;
        }
        const code = (rawCode || '').trim().toUpperCase();
        if (code.length < 4) {
          reject(new Error('Lütfen geçerli bir oda kodu girin.'));
          return;
        }

        this.destroy();
        let settled = false;
        const peer = new global.Peer(undefined, { debug: 1 });
        this.peer = peer;

        const timeout = setTimeout(() => {
          if (!settled) {
            settled = true;
            this.destroy();
            reject(new Error('Odaya bağlanılamadı. Oda kodunu kontrol edin.'));
          }
        }, 12000);

        peer.on('open', () => {
          const targetId = PEER_PREFIX + code;
          const conn = peer.connect(targetId, { reliable: true });
          this.hostConn = conn;

          conn.on('open', () => {
            this.role = 'guest';
            this.roomCode = code;
            const meta = extraMeta || {};
            conn.send({
              type: 'JOIN_REQUEST',
              nickname: nickname,
              avatarId: avatarId || 'letter',
              throwAnimId: meta.throwAnimId || 'standard',
              title: meta.title || ''
            });
          });

          conn.on('data', (data) => {
            if (!data || typeof data !== 'object' || typeof data.type !== 'string') return;
            if (!settled && data.type === 'JOIN_ACCEPTED') {
              settled = true;
              clearTimeout(timeout);
              resolve(data);
            } else if (!settled && data.type === 'JOIN_REJECTED') {
              settled = true;
              clearTimeout(timeout);
              this.destroy();
              reject(new Error(data.reason || 'Odaya katılım reddedildi.'));
              return;
            }
            this.emit('guest_received', data);
          });

          conn.on('close', () => {
            if (!settled) {
              settled = true;
              clearTimeout(timeout);
              reject(new Error('Oda bağlantısı kapandı.'));
            } else {
              this.emit('host_disconnected');
            }
          });
        });

        peer.on('error', (err) => {
          clearTimeout(timeout);
          if (!settled) {
            settled = true;
            this.destroy();
            if (err && err.type === 'peer-unavailable') {
              reject(new Error('Bu koda sahip aktif bir oda bulunamadı (' + code + ').'));
            } else {
              reject(new Error('Bağlantı hatası: ' + (err.message || err.type)));
            }
          } else {
            this.emit('network_error', err);
          }
        });
      });
    }

    sendToHost(payload) {
      if (this.role === 'guest' && this.hostConn && this.hostConn.open) {
        this.hostConn.send(payload);
      }
    }

    sendToGuest(peerId, payload) {
      const conn = this.guestConns.get(peerId);
      if (conn && conn.open) {
        conn.send(payload);
      }
    }

    broadcastFromHost(payloadOrBuilder) {
      for (const [peerId, conn] of this.guestConns.entries()) {
        if (conn && conn.open) {
          const msg = typeof payloadOrBuilder === 'function' ? payloadOrBuilder(peerId) : payloadOrBuilder;
          if (msg) conn.send(msg);
        }
      }
    }
  }

  global.OkeyNetwork = OkeyNetwork;
})(typeof window !== 'undefined' ? window : globalThis);
