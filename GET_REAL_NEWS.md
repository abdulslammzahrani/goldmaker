# 📰 كيفية الحصول على أخبار حقيقية

## الطريقة الأسهل: NewsAPI.org (مجاني)

### 1. الحصول على API Key مجاني
1. اذهب إلى: https://newsapi.org/register
2. سجل حساب مجاني
3. احصل على API Key (100 requests/day مجاناً)

### 2. إضافة API Key
افتح ملف `.env` في جذر المشروع وأضف:

```env
VITE_NEWSAPI_KEY=your_api_key_here
```

### 3. إعادة تشغيل التطبيق
```bash
npm run dev
```

---

## مصادر RSS الحالية

النظام يحاول جلب الأخبار من:
- ✅ Yahoo Finance (Gold)
- ✅ CNN
- ✅ BBC Business
- ✅ CNBC
- ✅ MarketWatch
- ✅ Reuters

**ملاحظة:** بعض RSS feeds قد تفشل بسبب CORS. النظام يستخدم CORS proxies تلقائياً.

---

## الحلول البديلة

### 1. استخدام NewsAPI.org (موصى به)
- **مجاني:** 100 requests/day
- **سهل:** فقط أضف API key
- **موثوق:** يعمل بشكل ممتاز

### 2. مصادر RSS أخرى
يمكنك إضافة RSS feeds أخرى في `DataIntegrationService.ts`:
```typescript
const rssFeeds = [
  "https://your-rss-feed-url.com/rss",
  // ...
];
```

### 3. APIs مدفوعة (اختياري)
- **NewsAPI.org Pro:** $449/month (unlimited)
- **Alpha Vantage News:** $49.99/month
- **NewsData.io:** $99/month

---

## التحقق من الحالة

افتح Console في المتصفح (F12) وسترى:
- ✅ `Fetched X news articles from NewsAPI` - أخبار حقيقية من NewsAPI
- ✅ `Fetched X news articles from RSS feeds` - أخبار حقيقية من RSS
- ⚠️ `No real news sources available, returning mock news data` - بيانات وهمية

---

## نصائح

1. **ابدأ بـ NewsAPI.org** - أسهل وأسرع
2. **استخدم API key** - أفضل من RSS (أكثر موثوقية)
3. **راقب Console** - لمعرفة مصدر الأخبار
4. **Mock Data** - يظهر فقط إذا فشلت جميع المصادر

---

**آخر تحديث:** $(date)



























