# Yörünge Studio

**[Tarayıcıda deneyin](https://erentass6.github.io/yorunge-studio/)**

Bir eğriyi katman katman döndürerek geometrik desenler üretin. Çizimi istediğiniz yerde durdurup o ana kadar oluşan deseni **SVG** veya **2400 × 2400 piksel PNG** olarak kaydedebilirsiniz.

![Gelgit deseni, dokuz yaprak ve 52 katmanla mavi, mor ve pembe tonlarında çizilmiş bir sarmal](gelgit.png)

## Çalıştırma

[Projeyi ZIP olarak indirin](https://github.com/Erentass6/yorunge-studio/archive/refs/heads/main.zip), arşivi bir klasöre çıkarın ve `index.html` dosyasını güncel bir tarayıcıda açın. Kurulum gerekmez. Çizim ve dışa aktarma cihazınızda çalışır, internet bağlantısı gerektirmez.

## İlk deseninizi oluşturun

1. **Gelgit** ile başlayın. Dönüş açısını 44° yerine −44° yaparak sarmalın yönünü değiştirin.
2. **Renk paleti** bölümünden bir palet seçin. Katman sayısı çizgilerin sıklığını, kıvrım ise ilmeklerin şeklini belirler.
3. Oynat düğmesine basın. Çizimi duraklatın veya alt çubuğu sürükleyerek kaç katmanın görüneceğini seçin.
4. Bir sunumun üzerine yerleştirmek için **Saydam arka plan** seçeneğini açın. Görünen katmanları **SVG indir** veya **PNG indir** ile kaydedin.

**Sıfırla**, son seçtiğiniz hazır desene döner. Ayarları geri almak için `Ctrl + Z`, yinelemek için `Ctrl + Shift + Z` kullanın. Mac'te `Ctrl` yerine `⌘` tuşuna basın. Kaydırıcıları ok tuşlarıyla düzenleyebilir, büyük önizlemeden `Esc` ile çıkabilirsiniz.

![Hare deseni, merkezinde boşluk bulunan 16 yapraklı turuncu ve pembe bir halka](hare.png)

## Nasıl çiziliyor?

Her katman, farklı hızlarda ve ters yönlerde dönen iki vektörün toplamından oluşan kapalı bir eğridir. İkinci vektörün açısal hızı yaprak sayısına bağlıdır. Katmanlar ilerledikçe yarıçaplar, dönüş açısı ve renk değişir.

`geometry.js` eğrileri kübik Bézier parçalarıyla tanımlar. `studio.js` aynı yolu hem Canvas önizlemesinde hem de dışa aktarmada kullanır. SVG içindeki her katman ayrı bir `path` öğesidir.

## Testler

Node.js 18 veya daha yeni bir sürümle proje klasöründe çalıştırın.

```sh
node --test geometry.test.js
```

Testler eğrilerin kapanışını, çizim sınırlarını, uç değerleri, renk geçişlerini ve SVG katmanlarını kontrol eder. Tarayıcıda dışa aktarmayı denemek için çizimi iki katmanda durdurun, saydamlığı etkinleştirin ve iki biçimi de kaydedin. SVG dosyasında iki yol, PNG dosyasında ise saydam köşeler görmelisiniz.
