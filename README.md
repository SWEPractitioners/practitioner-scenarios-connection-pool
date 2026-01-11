# Connection Pool Exhaustion - Practitioner Scenario

## 🎯 Senaryo

Veritabanı bağlantı havuzu tükenmesi sorununu tespit edin. Servis yoğunlukta bağlantı hatası veriyor.

## 📋 Belirtiler

- Yoğun saatlerde bağlantı hataları oluşuyor
- "Too many connections" hatası alınıyor
- Bağlantılar kapatılmıyor gibi görünüyor

## 🔧 Kurulum

```bash
npm install
```

## 🧪 Test

```bash
npm test
```

## 📝 Göreviniz

1. `src/services/DatabaseService.js` dosyasını inceleyin
2. Bağlantı sızıntısına neden olan kodu bulun
3. Connection'ları düzgün şekilde kapatın
4. Lokal'de `npm test` ile testlerin geçtiğinden emin olun
5. Main branch'e Pull Request açın - testler otomatik çalışacak

## 💡 İpucu

- Her `acquire()` için bir `release()` olmalı
- Hata durumlarında bile connection kapatılmalı
- `try-finally` pattern kullanın
