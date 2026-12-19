# 🔐 دليل الوصول إلى لوحة التحكم الإدارية

## نظرة عامة

تم فصل لوحة التحكم الإدارية عن الحساب العادي. الآن تحتاج إلى تسجيل دخول منفصل للوصول إلى لوحة التحكم.

## كيفية الوصول

### 1. عبر الزر السريع (الأسهل)

في التطبيق الرئيسي، ستجد زر ذهبي دائري في الزاوية السفلية اليسرى مع أيقونة Shield.
اضغط عليه للوصول مباشرة إلى صفحة تسجيل دخول Admin.

### 2. عبر URL مباشر

افتح المتصفح وانتقل إلى:

```
http://localhost:5173?admin=true
```

**ملاحظة:** في Vite SPA، استخدم query parameter `?admin=true` بدلاً من `/admin`

### 2. بيانات تسجيل الدخول الافتراضية

**⚠️ تحذير:** هذه بيانات تجريبية فقط. يجب تغييرها في الإنتاج!

```
البريد الإلكتروني: admin@maker-ai.com
كلمة المرور: admin123
```

## الميزات

### ✅ ما تم إنجازه:

1. **نظام مصادقة منفصل**

   - `AuthContext` - إدارة حالة المصادقة
   - تسجيل دخول منفصل للـ Admin
   - حفظ حالة تسجيل الدخول في localStorage

2. **صفحة تسجيل دخول Admin**

   - تصميم احترافي متوافق مع التطبيق
   - رسائل خطأ واضحة
   - حماية من الوصول غير المصرح

3. **حماية المسارات**

   - `AdminRoute` - يتحقق من صلاحيات Admin
   - إعادة توجيه تلقائي لصفحة تسجيل الدخول

4. **إزالة أزرار Admin**

   - تم إزالة أزرار Admin من `ProfileModal`
   - تم إزالة أزرار Admin من `Sidebar`
   - المستخدمون العاديون لا يرون خيارات Admin

5. **AdminLayout منفصل**
   - Layout خاص بالـ Admin
   - Header مع معلومات المستخدم
   - زر تسجيل خروج

## البنية الجديدة

```
app/
├── contexts/
│   └── AuthContext.tsx          # إدارة المصادقة
├── components/
│   ├── admin/
│   │   ├── AdminLogin.tsx        # صفحة تسجيل الدخول
│   │   ├── AdminRoute.tsx        # حماية المسارات
│   │   └── AdminLayout.tsx      # Layout للـ Admin
│   └── AdminDashboard.tsx       # لوحة التحكم (كما هي)
```

## كيفية التطوير

### إضافة مصادقة حقيقية

في `app/contexts/AuthContext.tsx`، استبدل:

```typescript
// Mock authentication
const adminLogin = async (
  email: string,
  password: string
): Promise<boolean> => {
  // TODO: Replace with actual API call
  const adminCredentials = {
    email: "admin@maker-ai.com",
    password: "admin123",
  };
  // ...
};
```

بـ:

```typescript
const adminLogin = async (
  email: string,
  password: string
): Promise<boolean> => {
  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) {
      const data = await response.json();
      // Save token and user data
      // ...
      return true;
    }
    return false;
  } catch (error) {
    return false;
  }
};
```

## الأمان

### ⚠️ مهم جداً:

1. **تغيير بيانات الدخول الافتراضية** في الإنتاج
2. **استخدام HTTPS** في الإنتاج
3. **تشفير كلمات المرور** في قاعدة البيانات
4. **استخدام JWT tokens** للمصادقة
5. **Rate limiting** لمنع هجمات Brute Force
6. **2FA** للمستخدمين الإداريين

## الاختبار

1. افتح التطبيق العادي - يجب ألا ترى أزرار Admin
2. انتقل إلى `/admin` - يجب أن ترى صفحة تسجيل الدخول
3. سجل دخول بالبيانات الافتراضية
4. يجب أن ترى لوحة التحكم الإدارية

---

**آخر تحديث:** 11 يناير 2026
