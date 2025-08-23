# daim-post-app

تهيئة شاملة لرفع المشروع على GitHub وتشغيله على الويب مع SSL والدومين **daim-post.online**،
مع تجهيز غلاف (Wrapper) لتطبيقات Android و iOS عبر **Capacitor** – كل ذلك ضمن ملف مشروع واحد.

## المحتويات
- Web (Vite) جاهز للبناء (`npm run build`).
- **Dockerfile** + **docker-compose** باستخدام **Caddy** للحصول على SSL تلقائي عبر Let's Encrypt.
- **Caddyfile** مضبوط على `https://daim-post.online`.
- سكربتات Capacitor في `package.json` لتوليد Android/iOS.
- GitHub Actions:
  - نشر الويب على GitHub Pages.
  - بناء تطبيق Android (توليد APK) – تشغيل يدوي.
  - Placeholder لبناء iOS (يتطلب توقيع Apple على macOS).

> **ملاحظة:** المشروع الحالي لا يحوي API/Backend داخل الأرشيف المرفوع. إن كنت تحتاج API، أضف خدمة مستقلة (Node/Express أو غيره) ويمكننا توسيع `docker-compose.yml` لها وربطها بعكس Proxy من Caddy.

---

## 1) تشغيل Web على سيرفر مع SSL (Caddy)
### متطلبات
- خادم Ubuntu/Debian مع Docker و Docker Compose.
- توجيه DNS لـ `daim-post.online` إلى IP الخادم (A record).

### خطوات
```bash
# على السيرفر
git clone <REPO_URL> daim-post-app
cd daim-post-app

# بناء وتشغيل بالحاويات
docker compose build
docker compose up -d
```

- سيتولى Caddy جلب شهادات SSL تلقائياً (Let's Encrypt) باستخدام البريد `admin@daim-post.online`.
- عدل البريد في `Caddyfile` إذا رغبت.

### تحديثات التطبيق
```bash
git pull
docker compose build
docker compose up -d
```

---

## 2) النشر على GitHub Pages (اختياري)
- فعّل GitHub Pages لنطاق الفرع `gh-pages` عبر Workflow.
- ادفع التغييرات إلى فرع `main` وسيتم البناء تلقائياً.

---

## 3) تجهيز Android
```bash
npm ci
npm run build
npm run android:init
# لتفتح Android Studio محلياً:
npm run android:open
```
- داخل Android Studio: قم بإعداد التواقيع **(Signing)** ثم `Build > Generate Signed Bundle/APK`.
- في GitHub Actions يوجد Workflow يدوي لبناء APK غير موقّع تلقائياً.

## 4) تجهيز iOS
```bash
npm ci
npm run build
npm run ios:init
npm run ios:open  # على جهاز macOS فقط
```
- افتح المشروع في Xcode، أضف حساب Apple وتوقيعاً صحيحاً ثم قم بالأرشفة والرفع TestFlight/App Store.

---

## 5) متغيرات وإعدادات
- `Caddyfile`: غيّر `tls admin@daim-post.online` لبريدك.
- `capacitor.config.ts`: تأكد من `allowNavigation` لو كان لديك API خارجي.
- إن أضفت API محلياً عبر Docker، حدّث CORS وواجهات الاتصال في واجهة الويب.

---

## 6) أوامر npm المهمة
- `npm run dev` – تشغيل محلي.
- `npm run build` – بناء للإنتاج.
- `npm run preview` – معاينة البناء.
- `npm run mobile:sync` – مزامنة ملفات Capacitor بعد تعديل الويب.

---

## 7) أسئلة شائعة
**أواجه مشكلة SSL؟** تأكد من أن DNS يشير إلى الخادم وأن المنافذ 80/443 مفتوحة.  
**أين أجد الملفات المبنية؟** داخل مجلد `dist/` بعد `npm run build`.  
**هل أحتاج Backend؟** هذا المشروع Web فقط. أبلغني بنوع الـAPI المطلوب (مصادقة، CRUD، إلخ) لأضيف خدمة جاهزة (Express + Prisma مثلاً) داخل `docker-compose`.

بالتوفيق! 🚀
