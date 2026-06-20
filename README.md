# 🎯 نظام العرض التلقائي للمبيعات | Automated Sales Posting System

<div dir="rtl">

## 📖 نظرة عامة

نظام عرض تلقائي كامل للمبيعات يشتغل لوحده وينشر عروضك داخل الروم كل فترة بدون تدخل منك!

### ✨ المميزات الرئيسية

- 🤖 **نشر تلقائي كامل** - ينشر في الرومات اللي تختارها بدون تدخل منك
- ⏰ **تحديد وقت النشر** - كل ساعة، كل 5 ساعات، يومياً، أو مخصص
- 🖼️ **دعم الصور** - إمكانية إضافة صور متعددة لكل عرض
- 🎛️ **لوحة تحكم احترافية** - إدارة كاملة باستخدام Embeds وأزرار Discord
- 🔄 **تفعيل وتعطيل** - تحكم في كل عرض بضغطة زر
- 👥 **عدة حسابات** - دعم حسابات متعددة للنشر
- 📊 **إحصائيات مباشرة** - عدد المنشورات والحسابات والحالة
- 💾 **نظام JSON** - حفظ البيانات بشكل آمن ومنظم

### 🎯 مناسب لـ

- 🛍️ أصحاب المتاجر
- 💼 السيرفرات التجارية
- 🤖 خدمات البوتات
- 🎮 عروض السيرفرات والألعاب
- 📢 أي نوع من الإعلانات المتكررة

## 📋 المتطلبات

- Node.js (v16 أو أحدث)
- حساب Discord (للتوكن)
- معرفة بسيطة بـ Discord

## 🚀 التثبيت

### 1. تحميل المشروع

```bash
git clone https://github.com/ManoX0/123.git
cd 123
```

### 2. تثبيت الحزم

```bash
npm install
```

### 3. إعداد ملف البيئة

```bash
cp .env.example .env
```

ثم افتح ملف `.env` وضع التوكن الرئيسي:

```env
MAIN_TOKEN=YOUR_MAIN_TOKEN_HERE
```

### 4. إعداد الحسابات

افتح ملف `accounts.json` وأضف حساباتك:

```json
{
  "acc1": {
    "name": "حساب التجربة 1",
    "token": "YOUR_TOKEN_HERE"
  },
  "acc2": {
    "name": "حساب التجربة 2",
    "token": "YOUR_TOKEN_HERE"
  }
}
```

### 5. تشغيل النظام

```bash
npm start
```

## 📱 كيفية الاستخدام

### الأوامر الأساسية

| الأمر | الوصف |
|------|------|
| `!dashboard` أو `!لوحة` | عرض لوحة التحكم الرئيسية |
| `!help` أو `!مساعدة` | عرض قائمة الأوامر |
| `!addpost` | إضافة منشور جديد |
| `!addaccount` | إضافة حساب جديد |
| `!toggle <post_id>` | تفعيل/تعطيل منشور |
| `!deletepost <post_id>` | حذف منشور |
| `!sendnow <post_id>` | إرسال منشور فوراً |

### 🎨 لوحة التحكم

استخدم الأمر `!dashboard` لعرض لوحة التحكم التي تحتوي على:

- 📊 **الإحصائيات** - عدد المنشورات والحسابات المفعلة
- 📋 **قائمة المنشورات** - عرض جميع المنشورات مع حالتها
- 👤 **قائمة الحسابات** - عرض الحسابات المتصلة
- ➕ **أزرار سريعة** - للإضافة والتحكم السريع

### ➕ إضافة منشور جديد

#### الطريقة 1: باستخدام الأمر

```
!addpost <account_id> <channel_id> <interval> <title> | <content>
```

**مثال:**

```
!addpost acc1 123456789012345 3hours عرض خاص | 🎉 احصل على خصم 50% الآن!
```

#### الفواصل الزمنية المتاحة

- `hourly` - كل ساعة
- `2hours` - كل ساعتين
- `3hours` - كل 3 ساعات
- `5hours` - كل 5 ساعات
- `12hours` - كل 12 ساعة
- `daily` - يومياً
- `custom` - مخصص (استخدم Cron Expression)

#### إضافة صور للمنشور

أضف روابط الصور بعد المحتوى مفصولة بمسافات:

```
!addpost acc1 123456789 3hours عرض مع صورة | محتوى العرض https://i.imgur.com/image1.png https://i.imgur.com/image2.png
```

### الطريقة 2: التعديل اليدوي في posts.json

```json
[
  {
    "id": "post_1",
    "title": "عرض خاص",
    "content": "🎉 احصل على خصم 50% الآن!",
    "accountId": "acc1",
    "channelId": "123456789012345",
    "interval": "3hours",
    "enabled": true,
    "images": [
      "https://i.imgur.com/image1.png",
      "https://i.imgur.com/image2.png"
    ],
    "lastSent": null
  }
]
```

### 🔑 إضافة حساب جديد

#### الطريقة 1: باستخدام الأمر

```
!addaccount <account_id> <name> <token>
```

**مثال:**

```
!addaccount acc3 "حساب جديد" YOUR_TOKEN_HERE
```

#### الطريقة 2: التعديل اليدوي في accounts.json

```json
{
  "acc3": {
    "name": "حساب جديد",
    "token": "YOUR_TOKEN_HERE"
  }
}
```

### 🔄 تفعيل/تعطيل منشور

```
!toggle post_1
```

### 🗑️ حذف منشور

```
!deletepost post_1
```

### 📤 إرسال منشور فوراً

```
!sendnow post_1
```

## 🔐 الحصول على التوكن

### ⚠️ تحذير هام

**استخدام self-bots يخالف شروط خدمة Discord. استخدم هذا النظام على مسؤوليتك الخاصة.**

### طريقة الحصول على التوكن

1. افتح Discord في المتصفح
2. اضغط `F12` لفتح Developer Tools
3. اذهب إلى تبويب `Console`
4. الصق هذا الكود:

```javascript
(webpackChunkdiscord_app.push([[''],{},e=>{m=[];for(let c in e.c)m.push(e.c[c])}]),m).find(m=>m?.exports?.default?.getToken!==void 0).exports.default.getToken()
```

5. انسخ التوكن (لا تشاركه مع أحد!)

## 🔧 الإعدادات المتقدمة

### استخدام Cron Expression مخصص

إذا أردت فاصل زمني غير موجود في الخيارات، استخدم `custom` مع Cron Expression:

**أمثلة:**

```json
{
  "interval": "custom",
  "customCron": "0 */4 * * *"
}
```

- `0 * * * *` - كل ساعة
- `0 */2 * * *` - كل ساعتين
- `0 0 * * *` - كل يوم في منتصف الليل
- `0 12 * * *` - كل يوم الساعة 12 ظهراً
- `0 0 * * 0` - كل أحد في منتصف الليل

### مرجع Cron Expression

```
* * * * *
│ │ │ │ │
│ │ │ │ └─ يوم الأسبوع (0-7) (0 و 7 = الأحد)
│ │ │ └─── الشهر (1-12)
│ │ └───── يوم من الشهر (1-31)
│ └─────── الساعة (0-23)
└───────── الدقيقة (0-59)
```

## 📊 بنية الملفات

```
123/
├── index.js              # الملف الرئيسي
├── package.json          # معلومات المشروع
├── accounts.json         # بيانات الحسابات
├── posts.json            # بيانات المنشورات
├── .env                  # متغيرات البيئة (لا تشاركه)
├── .env.example          # مثال على متغيرات البيئة
├── .gitignore            # ملفات مستبعدة من Git
└── README.md             # هذا الملف
```

## 🛡️ الأمان

- ⚠️ **لا تشارك ملف `.env`** - يحتوي على التوكن الرئيسي
- ⚠️ **لا تشارك ملف `accounts.json`** - يحتوي على توكنات الحسابات
- ⚠️ **احفظ نسخة احتياطية** من ملفات JSON بشكل دوري
- 🔒 **استخدم `.gitignore`** لتجنب رفع البيانات الحساسة

## 🐛 حل المشاكل

### البوت لا يستجيب

1. تأكد من صحة التوكن في `.env`
2. تأكد من تشغيل البوت بنجاح (`npm start`)
3. تحقق من وجود أخطاء في Console

### المنشور لا يُرسل

1. تأكد من صحة `channel_id`
2. تأكد من أن الحساب لديه صلاحية الإرسال في القناة
3. تأكد من أن المنشور مفعل (`enabled: true`)
4. تحقق من صحة التوكن في `accounts.json`

### الصور لا تظهر

1. تأكد من أن روابط الصور صحيحة
2. استخدم روابط مباشرة للصور (تنتهي بـ .png, .jpg, .gif)
3. جرب رفع الصور على Imgur أو مواقع مشابهة

## 📝 أمثلة عملية

### مثال 1: إعلان متجر

```json
{
  "id": "store_offer_1",
  "title": "عرض المتجر اليومي",
  "content": "🛍️ **عرض خاص لليوم!**\n\n✨ خصم 30% على جميع المنتجات\n🎁 توصيل مجاني\n⏰ العرض لمدة 24 ساعة فقط!\n\n🔗 رابط المتجر: https://store.com",
  "accountId": "store_account",
  "channelId": "123456789012345",
  "interval": "daily",
  "enabled": true,
  "images": ["https://i.imgur.com/store-banner.png"]
}
```

### مثال 2: إعلان سيرفر

```json
{
  "id": "server_ad_1",
  "title": "إعلان السيرفر",
  "content": "🎮 **انضم لأفضل سيرفر!**\n\n⚡ 200+ لاعب أونلاين\n🎁 هدايا يومية\n🏆 بطولات أسبوعية\n💎 VIP مجاني للأوائل\n\n📌 IP: play.server.com",
  "accountId": "server_account",
  "channelId": "987654321098765",
  "interval": "3hours",
  "enabled": true,
  "images": []
}
```

### مثال 3: خدمة بوتات

```json
{
  "id": "bot_service_1",
  "title": "خدمة البوتات",
  "content": "🤖 **برمجة بوتات Discord احترافية!**\n\n✅ بوتات مخصصة حسب طلبك\n✅ أسعار منافسة\n✅ دعم فني 24/7\n✅ تسليم سريع\n\n📞 للطلب: https://discord.gg/example",
  "accountId": "bot_dev_account",
  "channelId": "456789012345678",
  "interval": "5hours",
  "enabled": true,
  "images": ["https://i.imgur.com/bot1.png", "https://i.imgur.com/bot2.png"]
}
```

## 🚀 تطويرات مستقبلية

- [ ] واجهة ويب للتحكم
- [ ] دعم Webhooks
- [ ] إحصائيات متقدمة
- [ ] نظام القوالب
- [ ] جدولة متقدمة بالتاريخ والوقت
- [ ] دعم Reactions التلقائية
- [ ] نظام الفلاتر والشروط

## 📄 الترخيص

MIT License - يمكنك استخدام وتعديل الكود بحرية

## 🤝 المساهمة

المساهمات مرحب بها! افتح Issue أو Pull Request

## 📞 الدعم

للدعم والمساعدة، افتح Issue في GitHub

---

**تطوير:** ManoX0  
**الإصدار:** 1.0.0  
**آخر تحديث:** ديسمبر 2024

</div>

---

## English Documentation

### Overview

A complete automated sales posting system that works independently and posts your offers in Discord channels at set intervals without manual intervention!

### Features

- 🤖 **Fully Automated Posting** - Posts in your selected channels without manual intervention
- ⏰ **Flexible Scheduling** - Hourly, every 5 hours, daily, or custom intervals
- 🖼️ **Multi-Image Support** - Add multiple images to each post
- 🎛️ **Professional Dashboard** - Complete management using Discord Embeds and Buttons
- 🔄 **Enable/Disable Control** - Control each post with a button press
- 👥 **Multiple Accounts** - Support for multiple posting accounts
- 📊 **Live Statistics** - Post count, accounts, and status
- 💾 **JSON System** - Secure and organized data storage

### Quick Start

1. Clone the repository
2. Run `npm install`
3. Copy `.env.example` to `.env` and add your main token
4. Configure accounts in `accounts.json`
5. Run `npm start`
6. Use `!dashboard` to access the control panel

### Warning

**Using self-bots violates Discord's Terms of Service. Use at your own risk.**

---

**Made with ❤️ by ManoX0**
