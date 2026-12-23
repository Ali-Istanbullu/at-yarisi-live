# At Yarışı (TikTok LIVE)

İzleyicilerin hediye ve yorumla atları koşturduğu, ülkelerin yarıştığı canlı yayın oyunu.

<img src="ekran.png" width="320" alt="Test modunda yayın ekranı: 12 ülkenin atı çim pistte yarışıyor">

Kurulum: `KUR.bat`. Deneme: `TEST.bat`. Yayın: `BASLAT.bat`.

- Yayın ekranı: http://127.0.0.1:5190 (tek tık müzik, çift tık tam ekran)
- Panel: http://127.0.0.1:5190/panel

## Kurallar
- Şeridin solundaki hediye o ülkenin atını ilerletir.
- Başka bir hediye, gönderenin yorumda yazdığı ülkeye gider. Ülke yazmamışsa yazana kadar bekler.
- Yorum küçük destek verir. Şans yoktur, bitişe ilk varan kazanır.
- Kazanan ekranında gelen destek sonraki yarışa eklenir.

Skorlar `veri/skor.json`, ayarlar `veri/ayar.json` içinde tutulur. Testler: `npm test`.

TikTok bağlantısı resmî olmayan `tiktok-live-connector` paketiyle kurulur.
