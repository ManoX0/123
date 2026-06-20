const { Client } = require('discord.js-selfbot-v13');
const cron = require('node-cron');
const {
    addPost,
    addAccount,
    togglePost,
    deletePost,
    deleteAccount,
    loadData,
    saveData
} = require('./commands');

// البيانات
let posts = loadData('posts.json');
let accounts = loadData('accounts.json');
let scheduledJobs = {};

// إنشاء عميل رئيسي (للوحة التحكم)
const mainClient = new Client({ checkUpdate: false });

// عملاء الحسابات
const accountClients = {};

// الألوان
const COLORS = {
    SUCCESS: 0x00FF00,
    ERROR: 0xFF0000,
    INFO: 0x00BFFF,
    WARNING: 0xFFA500,
    PRIMARY: 0x5865F2
};

// إنشاء Embed
const createEmbed = (title, description, color = COLORS.PRIMARY) => {
    return {
        title: title,
        description: description,
        color: color,
        timestamp: new Date(),
        footer: { text: 'نظام العرض التلقائي للمبيعات' }
    };
};

// إنشاء أزرار
const createButtons = (buttons) => {
    return {
        type: 1,
        components: buttons.map(btn => ({
            type: 2,
            style: btn.style || 1,
            label: btn.label,
            custom_id: btn.id,
            emoji: btn.emoji || undefined,
            disabled: btn.disabled || false
        }))
    };
};

// تسجيل دخول الحسابات
const loginAccounts = async () => {
    for (const [accountId, accountData] of Object.entries(accounts)) {
        try {
            if (!accountClients[accountId]) {
                const client = new Client({ checkUpdate: false });
                
                client.on('ready', () => {
                    console.log(`✅ تم تسجيل دخول الحساب: ${client.user.tag}`);
                });

                await client.login(accountData.token);
                accountClients[accountId] = client;
            }
        } catch (error) {
            console.error(`❌ خطأ في تسجيل دخول الحساب ${accountId}:`, error.message);
        }
    }
};

// إرسال منشور
const sendPost = async (post) => {
    if (!post.enabled) return;

    const account = accounts[post.accountId];
    if (!account) {
        console.error(`❌ الحساب ${post.accountId} غير موجود`);
        return;
    }

    const client = accountClients[post.accountId];
    if (!client || !client.user) {
        console.error(`❌ الحساب ${post.accountId} غير متصل`);
        return;
    }

    try {
        const channel = await client.channels.fetch(post.channelId);
        if (!channel) {
            console.error(`❌ القناة ${post.channelId} غير موجودة`);
            return;
        }

        const messageOptions = { content: post.content };

        // إضافة الصور إن وجدت
        if (post.images && post.images.length > 0) {
            messageOptions.files = post.images.map((url, index) => ({
                attachment: url,
                name: `image${index + 1}.png`
            }));
        }

        await channel.send(messageOptions);
        
        // تحديث آخر إرسال
        post.lastSent = new Date().toISOString();
        saveData('posts.json', posts);
        
        console.log(`✅ تم إرسال منشور: ${post.title} | الحساب: ${client.user.tag}`);
    } catch (error) {
        console.error(`❌ خطأ في إرسال المنشور ${post.title}:`, error.message);
    }
};

// جدولة المنشورات
const schedulePost = (post) => {
    if (!post.enabled) return;

    // إلغاء الجدولة القديمة إن وجدت
    if (scheduledJobs[post.id]) {
        scheduledJobs[post.id].stop();
        delete scheduledJobs[post.id];
    }

    // إنشاء جدولة جديدة
    let cronExpression;
    
    switch (post.interval) {
        case 'hourly':
            cronExpression = '0 * * * *'; // كل ساعة
            break;
        case '2hours':
            cronExpression = '0 */2 * * *'; // كل ساعتين
            break;
        case '3hours':
            cronExpression = '0 */3 * * *'; // كل 3 ساعات
            break;
        case '5hours':
            cronExpression = '0 */5 * * *'; // كل 5 ساعات
            break;
        case '12hours':
            cronExpression = '0 */12 * * *'; // كل 12 ساعة
            break;
        case 'daily':
            cronExpression = '0 0 * * *'; // يومياً
            break;
        case 'custom':
            cronExpression = post.customCron || '0 * * * *';
            break;
        default:
            cronExpression = '0 * * * *';
    }

    try {
        const job = cron.schedule(cronExpression, () => sendPost(post), {
            scheduled: true,
            timezone: "UTC"
        });
        
        scheduledJobs[post.id] = job;
        console.log(`📅 تم جدولة المنشور: ${post.title} - ${post.interval}`);
    } catch (error) {
        console.error(`❌ خطأ في جدولة المنشور ${post.title}:`, error.message);
    }
};

// إعادة جدولة جميع المنشورات
const rescheduleAllPosts = () => {
    // إلغاء جميع الجدولات
    Object.values(scheduledJobs).forEach(job => job.stop());
    scheduledJobs = {};

    // إعادة تحميل البيانات
    posts = loadData('posts.json');
    accounts = loadData('accounts.json');

    // جدولة المنشورات المفعلة
    posts.filter(p => p.enabled).forEach(post => schedulePost(post));
};

// عرض لوحة التحكم الرئيسية
const showDashboard = async (message) => {
    const totalPosts = posts.length;
    const activePosts = posts.filter(p => p.enabled).length;
    const totalAccounts = Object.keys(accounts).length;

    const embed = createEmbed(
        '🎯 لوحة التحكم - نظام العرض التلقائي للمبيعات',
        `**📊 الإحصائيات:**\n` +
        `• إجمالي المنشورات: ${totalPosts}\n` +
        `• المنشورات المفعلة: ${activePosts}\n` +
        `• عدد الحسابات: ${totalAccounts}\n\n` +
        `**📝 الأوامر السريعة:**\n` +
        `• \`!help\` - عرض المساعدة\n` +
        `• \`!addpost\` - إضافة منشور جديد\n` +
        `• \`!addaccount\` - إضافة حساب جديد\n` +
        `• \`!listposts\` - عرض قائمة المنشورات\n` +
        `• \`!listaccounts\` - عرض قائمة الحسابات\n\n` +
        `**🔗 روابط مفيدة:**\n` +
        `• [الوثائق الكاملة](https://github.com/ManoX0/123)\n` +
        `• [الإبلاغ عن مشكلة](https://github.com/ManoX0/123/issues)`,
        COLORS.PRIMARY
    );

    return message.channel.send({ embeds: [embed] });
};

// قائمة المنشورات
const showPostsList = async (message, page = 0) => {
    const postsPerPage = 5;
    const start = page * postsPerPage;
    const end = start + postsPerPage;
    const pagePosts = posts.slice(start, end);

    if (pagePosts.length === 0) {
        const embed = createEmbed(
            '📋 قائمة المنشورات',
            'لا توجد منشورات حالياً. استخدم `!addpost` لإنشاء منشور جديد.',
            COLORS.WARNING
        );
        return message.channel.send({ embeds: [embed] });
    }

    let description = '';
    pagePosts.forEach((post, index) => {
        const status = post.enabled ? '🟢 مفعل' : '🔴 معطل';
        const account = accounts[post.accountId];
        const accountName = account ? account.name : 'حساب غير معروف';
        const lastSent = post.lastSent ? new Date(post.lastSent).toLocaleString('ar-EG') : 'لم يُرسل بعد';
        
        description += `**${start + index + 1}. ${post.title}**\n`;
        description += `• الحالة: ${status}\n`;
        description += `• الحساب: ${accountName}\n`;
        description += `• التكرار: ${post.interval}\n`;
        description += `• آخر إرسال: ${lastSent}\n`;
        description += `• ID: \`${post.id}\`\n`;
        description += `• الأوامر: \`!toggle ${post.id}\` | \`!sendnow ${post.id}\` | \`!deletepost ${post.id}\`\n\n`;
    });

    const totalPages = Math.ceil(posts.length / postsPerPage);
    const embed = createEmbed(
        `📋 قائمة المنشورات (صفحة ${page + 1}/${totalPages})`,
        description,
        COLORS.INFO
    );

    return message.channel.send({ embeds: [embed] });
};

// قائمة الحسابات
const showAccountsList = async (message) => {
    const accountsArray = Object.entries(accounts);

    if (accountsArray.length === 0) {
        const embed = createEmbed(
            '👤 قائمة الحسابات',
            'لا توجد حسابات حالياً. استخدم `!addaccount` لإضافة حساب جديد.',
            COLORS.WARNING
        );
        return message.channel.send({ embeds: [embed] });
    }

    let description = '';
    accountsArray.forEach(([id, account], index) => {
        const client = accountClients[id];
        const status = client && client.user ? '🟢 متصل' : '🔴 غير متصل';
        const username = client && client.user ? client.user.tag : 'غير متصل';
        const postsCount = posts.filter(p => p.accountId === id).length;
        
        description += `**${index + 1}. ${account.name}**\n`;
        description += `• الحالة: ${status}\n`;
        description += `• اسم المستخدم: ${username}\n`;
        description += `• عدد المنشورات: ${postsCount}\n`;
        description += `• ID: \`${id}\`\n`;
        description += `• الأوامر: \`!deleteaccount ${id}\`\n\n`;
    });

    const embed = createEmbed(
        '👤 قائمة الحسابات',
        description,
        COLORS.INFO
    );

    return message.channel.send({ embeds: [embed] });
};

// معالج الأوامر
mainClient.on('messageCreate', async (message) => {
    if (message.author.id !== mainClient.user.id) return;

    const args = message.content.split(' ');
    const command = args[0].toLowerCase();

    try {
        // أوامر اللوحة
        if (command === '!dashboard' || command === '!لوحة') {
            await message.delete().catch(() => {});
            await showDashboard(message);
        }

        // قائمة المنشورات
        else if (command === '!listposts' || command === '!قائمة_المنشورات') {
            await message.delete().catch(() => {});
            await showPostsList(message);
        }

        // قائمة الحسابات
        else if (command === '!listaccounts' || command === '!قائمة_الحسابات') {
            await message.delete().catch(() => {});
            await showAccountsList(message);
        }

        // إضافة منشور
        else if (command === '!addpost' || command === '!اضافة_منشور') {
            await message.delete().catch(() => {});
            
            if (args.length < 5) {
                const embed = createEmbed(
                    '➕ إضافة منشور جديد',
                    '**الصيغة:**\n' +
                    '```!addpost <account_id> <channel_id> <interval> <title> | <content> [image_urls...]```\n\n' +
                    '**الفواصل الزمنية المتاحة:**\n' +
                    '• `hourly` - كل ساعة\n' +
                    '• `2hours` - كل ساعتين\n' +
                    '• `3hours` - كل 3 ساعات\n' +
                    '• `5hours` - كل 5 ساعات\n' +
                    '• `12hours` - كل 12 ساعة\n' +
                    '• `daily` - يومياً\n\n' +
                    '**مثال:**\n' +
                    '```!addpost acc1 123456789 3hours عرض خاص | احصل على خصم 50%! https://i.imgur.com/image.png```',
                    COLORS.INFO
                );
                await message.channel.send({ embeds: [embed] });
            } else {
                const result = addPost(args);
                const embed = createEmbed(
                    result.success ? '✅ نجح' : '❌ خطأ',
                    result.message,
                    result.success ? COLORS.SUCCESS : COLORS.ERROR
                );
                await message.channel.send({ embeds: [embed] });
                
                if (result.success) {
                    rescheduleAllPosts();
                }
            }
        }

        // إضافة حساب
        else if (command === '!addaccount' || command === '!اضافة_حساب') {
            await message.delete().catch(() => {});
            
            if (args.length < 4) {
                const embed = createEmbed(
                    '🔑 إضافة حساب جديد',
                    '**الصيغة:**\n' +
                    '```!addaccount <account_id> <name> <token>```\n\n' +
                    '**مثال:**\n' +
                    '```!addaccount acc1 "حسابي الأول" YOUR_TOKEN_HERE```\n\n' +
                    '⚠️ **تحذير:** لا تشارك التوكن مع أحد!\n\n' +
                    '📖 [كيفية الحصول على التوكن](https://github.com/ManoX0/123#getting-token)',
                    COLORS.INFO
                );
                await message.channel.send({ embeds: [embed] });
            } else {
                const result = addAccount(args);
                const embed = createEmbed(
                    result.success ? '✅ نجح' : '❌ خطأ',
                    result.message,
                    result.success ? COLORS.SUCCESS : COLORS.ERROR
                );
                await message.channel.send({ embeds: [embed] });
                
                if (result.success && result.needsRestart) {
                    await loginAccounts();
                }
            }
        }

        // تفعيل/تعطيل منشور
        else if (command === '!toggle' || command === '!تبديل') {
            await message.delete().catch(() => {});
            
            const postId = args[1];
            if (!postId) {
                const embed = createEmbed('❌ خطأ', 'الرجاء تحديد ID المنشور\nمثال: `!toggle post_123456`', COLORS.ERROR);
                return message.channel.send({ embeds: [embed] });
            }

            const result = togglePost(postId);
            const embed = createEmbed(
                result.success ? '✅ نجح' : '❌ خطأ',
                result.message,
                result.success ? COLORS.SUCCESS : COLORS.ERROR
            );
            await message.channel.send({ embeds: [embed] });
            
            if (result.success) {
                rescheduleAllPosts();
            }
        }

        // حذف منشور
        else if (command === '!deletepost' || command === '!حذف_منشور') {
            await message.delete().catch(() => {});
            
            const postId = args[1];
            if (!postId) {
                const embed = createEmbed('❌ خطأ', 'الرجاء تحديد ID المنشور\nمثال: `!deletepost post_123456`', COLORS.ERROR);
                return message.channel.send({ embeds: [embed] });
            }

            const result = deletePost(postId);
            const embed = createEmbed(
                result.success ? '✅ نجح' : '❌ خطأ',
                result.message,
                result.success ? COLORS.SUCCESS : COLORS.ERROR
            );
            await message.channel.send({ embeds: [embed] });
            
            if (result.success) {
                rescheduleAllPosts();
            }
        }

        // حذف حساب
        else if (command === '!deleteaccount' || command === '!حذف_حساب') {
            await message.delete().catch(() => {});
            
            const accountId = args[1];
            if (!accountId) {
                const embed = createEmbed('❌ خطأ', 'الرجاء تحديد ID الحساب\nمثال: `!deleteaccount acc1`', COLORS.ERROR);
                return message.channel.send({ embeds: [embed] });
            }

            const result = deleteAccount(accountId);
            const embed = createEmbed(
                result.success ? '✅ نجح' : '❌ خطأ',
                result.message,
                result.success ? COLORS.SUCCESS : COLORS.ERROR
            );
            await message.channel.send({ embeds: [embed] });
        }

        // إرسال فوري
        else if (command === '!sendnow' || command === '!ارسال_الان') {
            await message.delete().catch(() => {});
            
            const postId = args[1];
            if (!postId) {
                const embed = createEmbed('❌ خطأ', 'الرجاء تحديد ID المنشور\nمثال: `!sendnow post_123456`', COLORS.ERROR);
                return message.channel.send({ embeds: [embed] });
            }

            const post = posts.find(p => p.id === postId);
            if (!post) {
                const embed = createEmbed('❌ خطأ', 'المنشور غير موجود', COLORS.ERROR);
                return message.channel.send({ embeds: [embed] });
            }

            await sendPost(post);
            
            const embed = createEmbed(
                '✅ تم الإرسال',
                `تم إرسال المنشور: ${post.title}`,
                COLORS.SUCCESS
            );
            await message.channel.send({ embeds: [embed] });
        }

        // مساعدة
        else if (command === '!help' || command === '!مساعدة') {
            await message.delete().catch(() => {});
            
            const embed = createEmbed(
                '📚 قائمة الأوامر - نظام العرض التلقائي للمبيعات',
                '**📊 أوامر العرض:**\n' +
                '• `!dashboard` - عرض لوحة التحكم الرئيسية\n' +
                '• `!listposts` - عرض قائمة جميع المنشورات\n' +
                '• `!listaccounts` - عرض قائمة الحسابات\n\n' +
                '**➕ أوامر الإضافة:**\n' +
                '• `!addpost <account_id> <channel_id> <interval> <title> | <content>` - إضافة منشور\n' +
                '• `!addaccount <account_id> <name> <token>` - إضافة حساب\n\n' +
                '**🔄 أوامر الإدارة:**\n' +
                '• `!toggle <post_id>` - تفعيل/تعطيل منشور\n' +
                '• `!deletepost <post_id>` - حذف منشور\n' +
                '• `!deleteaccount <account_id>` - حذف حساب\n' +
                '• `!sendnow <post_id>` - إرسال منشور فوراً\n\n' +
                '**ℹ️ معلومات:**\n' +
                '• `!help` - عرض هذه القائمة\n\n' +
                '**🔗 للمزيد من التفاصيل:**\n' +
                '[الوثائق الكاملة على GitHub](https://github.com/ManoX0/123)',
                COLORS.INFO
            );
            await message.channel.send({ embeds: [embed] });
        }
    } catch (error) {
        console.error('خطأ في معالجة الأمر:', error);
        const embed = createEmbed('❌ خطأ', `حدث خطأ: ${error.message}`, COLORS.ERROR);
        await message.channel.send({ embeds: [embed] });
    }
});

// عند جاهزية البوت الرئيسي
mainClient.on('ready', async () => {
    console.log(`✅ تم تسجيل دخول البوت الرئيسي: ${mainClient.user.tag}`);
    console.log('🚀 جاري تسجيل دخول الحسابات...');
    
    await loginAccounts();
    rescheduleAllPosts();
    
    console.log('✅ النظام جاهز للعمل!');
    console.log('📝 استخدم !dashboard أو !لوحة لعرض لوحة التحكم');
    console.log('📚 استخدم !help أو !مساعدة لعرض قائمة الأوامر');
});

// تسجيل دخول البوت الرئيسي
const MAIN_TOKEN = process.env.MAIN_TOKEN || 'YOUR_MAIN_TOKEN_HERE';

if (MAIN_TOKEN === 'YOUR_MAIN_TOKEN_HERE') {
    console.error('❌ خطأ: الرجاء تعيين MAIN_TOKEN في ملف .env');
    console.log('💡 نسخ ملف .env.example إلى .env وأضف التوكن الخاص بك');
    process.exit(1);
}

mainClient.login(MAIN_TOKEN).catch(error => {
    console.error('❌ خطأ في تسجيل الدخول:', error.message);
    console.log('💡 تأكد من صحة التوكن في ملف .env');
    process.exit(1);
});

// معالجة الأخطاء
process.on('unhandledRejection', (error) => {
    console.error('❌ خطأ غير معالج:', error);
});

process.on('uncaughtException', (error) => {
    console.error('❌ استثناء غير معالج:', error);
    process.exit(1);
});
