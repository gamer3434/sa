# SKETCHER

Tarayıcıda oynanan, Türkçe, birinci şahıs 3B korku oyunu. Paranormal içerik üreticisi Arda, gizemli bir e-postanın peşinden üç mekâna gider: terk edilmiş hastane, okul ve ev.

**Oyna:** https://gamer3434.github.io/sketcher/

## Kontroller

| | Bilgisayar | Telefon (yatay) |
|---|---|---|
| Yürü / koş | WASD / Shift | Soldaki joystick / sonuna kadar it |
| Bak | Fare | Sağda parmakla sürükle |
| Fener / pil değiştir | F / R | Fener / Pil |
| Kamera | C ya da sağ tık | Kamera |
| İncele | E | İncele |
| Belgeler | Tab | Belgeler |

## Teknik

Kurulum ve derleme yoktur, dosyalar olduğu gibi yayınlanır. Yerelde denemek için `python3 -m http.server` yeterlidir.

- `js/textures.js`: prosedürel PBR dokular
- `js/build.js`: geometri, eşyalar, el, kamera ve varlık modelleri
- `js/engine.js`: ışık, son işlem, oyuncu, varlık davranışı
- `js/story.js`: bölümler, belgeler, sonlar
- `js/main.js`: arayüz, girişler, oyun döngüsü
- `js/audio.js`: WebAudio ile üretilen sesler

three.js r159 (MIT). Yazı tipleri: Oswald, Courier Prime, Caveat, VT323 (SIL OFL).
