# دليل استخدام Data Integration Service

## نظرة عامة

`DataIntegrationService` هو خدمة شاملة تربط جميع مصادر البيانات الخارجية مع النظام.

## الإعداد الأولي

### 1. إنشاء ملف `.env`

انسخ `.env.example` إلى `.env`:

```bash
cp .env.example .env
```

### 2. الحصول على API Keys

#### GoldAPI.io
1. سجل في https://www.goldapi.io
2. احصل على API key من Dashboard
3. أضفه إلى `.env`:
   ```
   VITE_GOLDAPI_KEY=your_key_here
   ```

#### NewsAPI.org
1. سجل في https://newsapi.org
2. احصل على API key (مجاني: 100 requests/يوم)
3. أضفه إلى `.env`:
   ```
   VITE_NEWSAPI_KEY=your_key_here
   ```

#### Alpha Vantage
1. سجل في https://www.alphavantage.co/support/#api-key
2. احصل على API key مجاني
3. أضفه إلى `.env`:
   ```
   VITE_ALPHA_VANTAGE_KEY=your_key_here
   ```

#### FRED API
1. سجل في https://fred.stlouisfed.org/docs/api/api_key.html
2. احصل على API key مجاني
3. أضفه إلى `.env`:
   ```
   VITE_FRED_API_KEY=your_key_here
   ```

#### Twitter API (اختياري)
1. سجل في https://developer.twitter.com
2. احصل على Bearer Token
3. أضفه إلى `.env`:
   ```
   VITE_TWITTER_BEARER_TOKEN=your_token_here
   ```

## الاستخدام

### في Components

```typescript
import { useDataIntegration } from '../contexts/DataIntegrationContext';

function MyComponent() {
  const {
    goldPrice,
    news,
    historicalData,
    fedRate,
    isLoading,
    refreshAll,
  } = useDataIntegration();

  // Use the data
  useEffect(() => {
    if (goldPrice) {
      console.log('Current gold price:', goldPrice.price);
    }
  }, [goldPrice]);

  return (
    <div>
      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <div>
          <p>Gold Price: ${goldPrice?.price}</p>
          <p>News Count: {news.length}</p>
          <button onClick={refreshAll}>Refresh</button>
        </div>
      )}
    </div>
  );
}
```

### استخدام مباشر من Service

```typescript
import {
  getGoldPrice,
  getNews,
  getHistoricalData,
  fetchAllMarketData,
} from '../services/DataIntegrationService';

// Get gold price
const price = await getGoldPrice();

// Get news
const news = await getNews();

// Get all data at once
const allData = await fetchAllMarketData();
```

## WebSocket للبيانات المباشرة

```typescript
import { createBinanceWebSocket } from '../services/DataIntegrationService';

const ws = createBinanceWebSocket((priceData) => {
  console.log('New price:', priceData.price);
  // Update your UI
});

// Close when done
ws?.close();
```

## Caching

الخدمة تستخدم caching تلقائياً لتقليل الطلبات:

- Gold Price: 1 دقيقة
- News: 5 دقائق
- Historical Data: 10 دقائق

## Error Handling

جميع الدوال تعيد `null` أو `[]` عند الفشل، مع تسجيل الأخطاء في console.

## Fallback Strategy

الخدمة تستخدم fallback تلقائياً:
1. GoldAPI.io → Binance WebSocket → Mock data
2. NewsAPI.org → RSS Feeds → Empty array
3. Alpha Vantage → Mock data

## Rate Limiting

- GoldAPI.io: حسب الخطة
- NewsAPI.org: 100 requests/يوم (مجاني)
- Alpha Vantage: 5 requests/دقيقة
- FRED: لا يوجد حد (مجاني)
- Twitter: حسب الخطة

## Monitoring

راقب الأخطاء من خلال:
```typescript
const { errors } = useDataIntegration();
console.log('Errors:', errors);
```

## Troubleshooting

### مشكلة: لا تظهر البيانات
1. تحقق من API keys في `.env`
2. تحقق من console للأخطاء
3. تأكد من أن API keys صحيحة
4. تحقق من Rate Limits

### مشكلة: WebSocket لا يعمل
1. تحقق من الاتصال بالإنترنت
2. تحقق من CORS settings
3. استخدم HTTPS في الإنتاج

## التطوير المستقبلي

- [ ] إضافة RSS parser حقيقي
- [ ] إضافة Google Cloud NLP للـ sentiment
- [ ] إضافة Trading Economics API
- [ ] إضافة Redis للـ caching المتقدم
- [ ] إضافة Retry logic مع exponential backoff



























