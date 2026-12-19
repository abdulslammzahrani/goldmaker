# 🔐 دليل الوصول إلى لوحة التحكم الإدارية

## كيفية الوصول

افتح الموقع مع `?admin=true`، مثلًا:

```
https://<your-domain>/?admin=true
```

زر الوصول السريع (الدرع الذهبي) أُزيل من الواجهة العامة للإطلاق الأولي.

## من يستطيع الدخول؟

لا توجد أي بيانات دخول افتراضية. لوحة الإدارة تعمل فقط عندما يكون Supabase مضبوطًا
(`VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY`)، ولا يدخلها إلا مستخدم له صف
`role = 'admin'` في جدول `public.user_roles`.

- البريد الإلكتروني وحقل `user_metadata` **لا** يمنحان صلاحية المدير، لأن المستخدم يستطيع تعديلهما.
- بدون Supabase لا يمكن فتح لوحة الإدارة إطلاقًا.

## إعداد أول مدير

1. شغّل ملف الترحيل `supabase/migrations/20261219000000_user_roles.sql` على مشروع Supabase.
2. أنشئ حسابك من شاشة الدخول العادية (أو من لوحة Supabase → Authentication).
3. في Supabase → SQL Editor نفّذ (غيّر البريد):

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'you@example.com'
on conflict (user_id) do update set role = excluded.role;
```

4. افتح `/?admin=true` وسجّل الدخول.

## الملفات المعنية

- `app/contexts/AuthContext.tsx` — حالة الدخول (لا يوجد دخول وهمي للمدير).
- `app/services/SupabaseAuthService.ts` — `isAdminUser` يقرأ من `user_roles` فقط.
- `app/components/admin/AdminRoute.tsx` — يحمي لوحة الإدارة.
