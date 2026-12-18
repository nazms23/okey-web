# Klasik Okey Online (2, 3, 4 Kişilik · Sunucusuz WebRTC P2P & Bot)

Tarayıcı üzerinden sunucu kurulumu gerektirmeden oynanabilen **2, 3 ve 4 kişilik Klasik Düz Okey** oyunu.

## Özellikler
- **2, 3 ve 4 Kişilik Masa Düzeni:** Seçilen kişi sayısına göre otomatik konumlanan koltuklar ve atılan taş alanları (`Soldan Al / Sağa At` kuralına tam uyumlu).
- **Sunucusuz Online Çok Oyunculu (WebRTC / PeerJS):** Arka uç sunucusu kurmadan 6 haneli oda kodu veya davet linki (`?room=KOD`) ile arkadaşlarınla doğrudan tarayıcıdan tarayıcıya bağlanma; boş koltukları yapay zeka botlarla tamamlayabilme.
- **Akıllı Yapay Zeka Botlar:** İnternetsiz veya tek başına **Normal** ve **Usta** zorluk seviyelerinde 2, 3 veya 4 kişilik hızlı oyun.
- **Tam Klasik Düz Okey Kuralları:** 106 taş, Gösterge (+1 puan düşürme), Gerçek Okey (joker & ters çevirerek gizleme), Sahte Okey, `12-13-1` serisi (`13-1-2` engelli), Çifte Gitme (`x2`), 7 Çift bitme ve Okey atarak bitme (`2x` ceza).
- **2 Katlı Ahşap Istaka:** Fare sürükle-bırak, dokunmatik ekran desteği, **Seri Diz** ve **Çift Diz** otomatik dizilim butonları, çift tıkla taş atma ve masa içi hızlı sohbet.

## Nasıl Çalıştırılır?
1. **Doğrudan Açma:** `index.html` dosyasına çift tıklayarak tarayıcıda hemen açabilirsin.
2. **Yerel Web Sunucusu (Davet Linki Kopyalama İçin Önerilir):**
   ```powershell
   npx serve .
   ```
3. **Arkadaşlarla Uzaktan Oynama:** Klasörü **GitHub Pages**, **Netlify Drop** veya **Vercel** üzerine sürükleyip bırakarak ücretsiz statik site olarak yayınladığında, linki açan herkes 6 haneli oda koduyla birbirine bağlanabilir.
