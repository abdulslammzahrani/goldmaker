# خطوات إعداد ملف الربط - بسيطة وواضحة

## الخطوة 1: إنشاء ملف `.env`

```bash
cp .env.example .env
```

أو أنشئ ملف `.env` يدوياً في المجلد الرئيسي.

---

## الخطوة 2: الحصول على API Keys

### 1. GoldAPI.io (للأسعار المباشرة)
- اذهب إلى: https://www.goldapi.io
- سجل حساب جديد
- اختر الخطة ($49/شهر)
- انسخ API Key
- أضفه في `.env`:
  ```
  VITE_GOLDAPI_KEY=ضع_المفتاح_هنا
  ```

### 2. NewsAPI.org (للأخبار)
- اذهب إلى: https://newsapi.org
- سجل حساب جديد (مجاني)
- احصل على API Key
- أضفه في `.env`:
  ```
  VITE_NEWSAPI_KEY=ضع_المفتاح_هنا
  ```

### 3. Alpha Vantage (للبيانات التاريخية)
- اذهب إلى: https://www.alphavantage.co/support/#api-key
- املأ النموذج (مجاني)
- احصل على API Key
- أضفه في `.env`:
  ```
  VITE_ALPHA_VANTAGE_KEY=ضع_المفتاح_هنا
  ```

### 4. FRED API (للبيانات الاقتصادية)
- اذهب إلى: https://fred.stlouisfed.org/docs/api/api_key.html
- سجل حساب (مجاني)
- احصل على API Key
- أضفه في `.env`:
  ```
  VITE_FRED_API_KEY=ضع_المفتاح_هنا
  ```

---

## الخطوة 3: إعادة تشغيل التطبيق

```bash
npm run dev
```

---

## الخطوة 4: التحقق من العمل

1. افتح التطبيق في المتصفح
2. تحقق من LivePanel - يجب أن يظهر السعر الحقيقي
3. تحقق من LiveNewsFeed - يجب أن تظهر الأخبار الحقيقية
4. افتح Console في المتصفح (F12) - تحقق من عدم وجود أخطاء

---

## ملاحظات مهمة

- إذا لم تضيف API keys، النظام سيعمل بـ mock data
- Binance WebSocket يعمل تلقائياً (مجاني)
- Caching يعمل تلقائياً لتقليل التكلفة

---

## مثال على ملف `.env` النهائي

```env
VITE_GOLDAPI_KEY=goldapi_xxxxxxxxxxxxx
VITE_NEWSAPI_KEY=newsapi_xxxxxxxxxxxxx
VITE_ALPHA_VANTAGE_KEY=alphavantage_xxxxxxxxxxxxx
VITE_FRED_API_KEY=fred_xxxxxxxxxxxxx
```

---

**هذا كل شيء!** 🎉



























