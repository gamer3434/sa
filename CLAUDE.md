# SKETCHER • Kayıt 047

## Yerelde çalıştırma

Terminalde index.html dosyasının olduğu klasöre gir ve aşağıdaki komutu çalıştır.

    python3 -m http.server 8080 --bind 127.0.0.1

Windows'ta Python başlatıcısı kuruluysa şu komutu da kullanabilirsin.

    py -m http.server 8080 --bind 127.0.0.1

Tarayıcıda http://127.0.0.1:8080/ adresine git. Sesler ve model dosyaları HTTP üzerinden yüklendiği için HTML'yi çift tıklayarak açmak yeterli olmaz. Oyunun çalışması için Node.js ya da derleme işlemi gerekmiyor.

## Claude ile çalışma

Claude Code kullanıyorsan çıkarılan klasörde terminali aç ve `claude` yaz. Sohbet sürümünde SKETCHER-Kod.md dosyasını ekleyebilirsin. Dosya sığmazsa projeden index.html ve ilgilendiğin JavaScript dosyalarını seç.

Örnek istek

> SKETCHER bir Three.js korku oyunu. Önce index.html'deki yükleme sırasını ve oyun döngüsünü incele. Yaratığın hareketleri, sesleri ve korku sahneleri için hangi dosyaların birlikte çalıştığını açıkla. Mobil kontrolleri ve kayıt biçimini koru. Ben istemeden yayına gönderme.

## Proje haritası

- index.html ve style.*.css menüleri ve ekran kontrollerini tanımlar.
- js/main.*.js ana döngüyü, belgeleri, G.apparition ve G.caught sahnelerini yönetir.
- js/engine.*.js hareketi, görüşü, ışığı, yol bulmayı (NAV) ve takibi yönetir.
- Zorluk değerleri js/engine içindeki ZOR tablosundadır (kolay, normal, kabus); oyun G.Z ile okur, seçim G.opt.zor olarak saklanır. Normal asıl dengedir.
- js/patient.*.js mor yaratığın ağını ve animasyonlarını oluşturur.
- js/audio.*.js Web Audio efektlerini, js/dialogue.*.js Türkçe replikleri yönetir. Replik sesleri audio/voice-*.mp3 dosyalarındadır: h Arda (Bölüm 1 ve 3), d Deniz (Bölüm 1 ve 3), e giriş, k girişteki kahvaltı, f ve g Bölüm 2, t gizli kaset (Arda'nın ve Deniz'in çocuk sesleri). audio/dehset.mp3 sürekli korku ortamı, audio/korku*.mp3 tekil ürpertici seslerdir.
- Canavarın anlık çıkışları G.perch ile kapı ağzı ya da koridor noktası seçer. Tavandan inme ve kapı aralığından uzanma saldırıları G.attack içindedir (G.attack.tavan(), G.attack.kapi()); önce haber verir, uzaklaşmayanı yakalarlar. Ortam olaylarını (sönen lamba, tekleyen fener, aralanan kapı) G.haunt yönetir.
- js/korku.*.js yoğun korku olaylarını G.haunts havuzuna ekler (duvarda yürüyen kanlı eller, beliren yazılar, her karanlıkta yaklaşan yaratık, arkadan gelen adımlar, yalnızca kamerada görünen yaratık) ve bölümlerdeki kapanan oda sahnesini (G.tuzak) içerir. Bunlar öldürmez.
- js/hint.*.js takılan oyuncuya ipucu verir (HINT): önce sezdirir, sonra açıkça söyler, en sonunda yolu okla gösterir. H tuşu ya da İpucu düğmesi bekletmeden ister. Yeni bir görev eklenince GOREV tablosuna da satır eklenir.
- js/story.*.js bölümleri, olayları ve ilerlemeyi tanımlar.
- js/prologue.*.js girişi (ev, kedi, sokak, otobüs) kurar. js/chapter2.*.js Bölüm 2'nin GPT tarafından yazılan metnini ve mekânını içerir.
- js/phone.*.js Arda'nın telefonunu içerir: bölümlere göre mesajlar, açılmayan YouTube, Yılan ve FlyBird. Açıkken oyun durur (G.state 'phone').
- js/chapter3.*.js Bölüm 3'ün GPT tarafından yazılan metnini, okul bodrumunu ve bakılmadığında yürüyen yaratığı (prey) içerir.
- js/tape.*.js gizli kaseti (LEVELS.kaset) içerir; izlenir, oynanmaz ve kayda yazılmaz. Bir hikâyeyi (ilk, bolum2, bolum3) baştan sona Kabus'ta bitirince açılır: G.flags.kabus işareti zorluk düşürülünce silinir, kazanılanlar store 'kabus' içinde durur, menü rozeti oradan okunur.
- js/build.*.js ve js/textures.*.js ortamları ve nesneleri oluşturur.
- vendor/ Three.js ve lisansını içerir. MP3 dosyaları, görseller, yazı tipleri, grip-01.bin, fragman.mp4 ve fragman.vtt oyunun yerel kaynaklarıdır.

Bu bir statik site kopyasıdır. Dosya adlarını değiştirirsen index.html içindeki yolları da güncelle. Yerel düzenlemeler yayındaki sürümü kendiliğinden değiştirmez.
