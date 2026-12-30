# YÖKDİL Pusula sitesi

[cikmiskelimeler.com.tr](https://cikmiskelimeler.com.tr): YÖKDİL Sağlık, Sosyal ve Fen kelimeleri, kelime kartları, testler ve günlük tekrar.

Android uygulaması: [Google Play](https://play.google.com/store/apps/details?id=com.yokdilappnew)

## Geliştirme

```
sh web/derle.sh        # çalışma ekranını derler, siteyi dist/ içine üretir
npx gh-pages -d dist   # yayınlar
```

- `web/build.py`: sayfa üretici, `web/data.json`: kelimeler
- `web/src/`: çalışma ekranı (TypeScript)
- `web/reklam.json`: reklam ayarı (kapalı)
