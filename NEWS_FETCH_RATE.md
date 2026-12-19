# 📊 معدل سحب الأخبار الحالي

## الإعدادات الحالية

### 1. **Auto Refresh في DataIntegrationContext**
- **المعدل:** كل **60 ثانية** (دقيقة واحدة)
- **الموقع:** `app/contexts/DataIntegrationContext.tsx`
- **الكود:**
  ```typescript
  setInterval(() => {
    refreshAll(); // يشمل الأخبار
  }, 60000); // كل دقيقة
  ```

### 2. **Auto Refresh في LiveNewsFeed**
- **المعدل:** كل **300 ثانية** (5 دقائق)
- **الموقع:** `app/components/market/LiveNewsFeed.tsx`
- **الكود:**
  ```typescript
  setInterval(() => {
    refreshNews();
  }, 300000); // كل 5 دقائق
  ```

### 3. **Cache للأخبار**
- **مدة الـ Cache:** **300 ثانية** (5 دقائق)
- **الموقع:** `app/services/DataIntegrationService.ts`
- **الكود:**
  ```typescript
  getNewsCached() // Cache لمدة 5 دقائق
  ```

---

## المعدل الفعلي

### السحب الفعلي من APIs:
- **كل 5 دقائق** (بسبب Cache)
- حتى لو `refreshAll()` يعمل كل دقيقة، الـ Cache يمنع السحب الفعلي

### محاولات السحب:
- **كل دقيقة:** `refreshAll()` يحاول (لكن يستخدم Cache)
- **كل 5 دقائق:** `LiveNewsFeed` يحاول + Cache ينتهي = سحب فعلي

---

## ملخص

| المكون | المعدل | الوصف |
|--------|--------|-------|
| `refreshAll()` | كل 60 ثانية | يحاول تحديث جميع البيانات |
| `refreshNews()` | كل 300 ثانية | تحديث الأخبار مباشرة |
| News Cache | 300 ثانية | يمنع السحب المتكرر |
| **السحب الفعلي** | **كل 5 دقائق** | المعدل الحقيقي |

---

## التوصيات

### إذا أردت زيادة المعدل:
1. **تقليل Cache Time:**
   ```typescript
   // في getNewsCached()
   const cached = getCachedData<NewsArticle[]>(cacheKey, 180000); // 3 دقائق بدلاً من 5
   ```

2. **تقليل Interval في LiveNewsFeed:**
   ```typescript
   // في LiveNewsFeed.tsx
   setInterval(() => {
     refreshNews();
   }, 180000); // 3 دقائق بدلاً من 5
   ```

### إذا أردت تقليل المعدل (لتوفير API calls):
1. **زيادة Cache Time:**
   ```typescript
   const cached = getCachedData<NewsArticle[]>(cacheKey, 600000); // 10 دقائق
   ```

2. **زيادة Interval:**
   ```typescript
   setInterval(() => {
     refreshNews();
   }, 600000); // 10 دقائق
   ```

---

## ملاحظات

- **MyMemory Translation API:** مجاني لكن له limits (1000 requests/day)
- **RSS2JSON:** مجاني لكن قد يكون له rate limits
- **NewsAPI:** 100 requests/day (مجاني)

**الخلاصة:** المعدل الحالي (5 دقائق) مناسب لمعظم الحالات.

---

**آخر تحديث:** $(date)



























