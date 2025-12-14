const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// تحميل البيانات
const loadData = (filename) => {
    try {
        if (fs.existsSync(filename)) {
            return JSON.parse(fs.readFileSync(filename, 'utf8'));
        }
    } catch (error) {
        console.error(`خطأ في تحميل ${filename}:`, error.message);
    }
    return filename === 'posts.json' ? [] : {};
};

// حفظ البيانات
const saveData = (filename, data) => {
    try {
        fs.writeFileSync(filename, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error(`خطأ في حفظ ${filename}:`, error.message);
        return false;
    }
};

// إضافة منشور جديد
const addPost = (args) => {
    try {
        // تحليل المعاملات
        const accountId = args[1];
        const channelId = args[2];
        const interval = args[3];
        
        // دمج باقي المعاملات كمحتوى
        const fullContent = args.slice(4).join(' ');
        const [titleAndContent, ...imageUrls] = fullContent.split(/\s+(https?:\/\/[^\s]+)/g);
        const [title, content] = titleAndContent.split('|').map(s => s.trim());

        if (!accountId || !channelId || !interval || !title || !content) {
            return {
                success: false,
                message: 'الرجاء إدخال جميع المعاملات المطلوبة\nالصيغة: !addpost <account_id> <channel_id> <interval> <title> | <content> [image_urls...]'
            };
        }

        // التحقق من الفاصل الزمني
        const validIntervals = ['hourly', '2hours', '3hours', '5hours', '12hours', 'daily', 'custom'];
        if (!validIntervals.includes(interval)) {
            return {
                success: false,
                message: `الفاصل الزمني غير صحيح. استخدم أحد: ${validIntervals.join(', ')}`
            };
        }

        // تحميل البيانات
        const posts = loadData('posts.json');
        const accounts = loadData('accounts.json');

        // التحقق من وجود الحساب
        if (!accounts[accountId]) {
            return {
                success: false,
                message: `الحساب ${accountId} غير موجود. أضف الحساب أولاً باستخدام !addaccount`
            };
        }

        // استخراج روابط الصور
        const images = imageUrls.filter(url => 
            url && url.match(/https?:\/\/[^\s]+\.(png|jpg|jpeg|gif|webp)/i)
        );

        // إنشاء منشور جديد
        const newPost = {
            id: `post_${Date.now()}`,
            title: title,
            content: content,
            accountId: accountId,
            channelId: channelId,
            interval: interval,
            enabled: true,
            images: images,
            lastSent: null,
            createdAt: new Date().toISOString()
        };

        posts.push(newPost);
        
        if (saveData('posts.json', posts)) {
            return {
                success: true,
                message: `تم إضافة المنشور بنجاح!\n\n**العنوان:** ${title}\n**ID:** \`${newPost.id}\`\n**الحساب:** ${accountId}\n**التكرار:** ${interval}\n**الصور:** ${images.length} صورة`,
                post: newPost
            };
        } else {
            return {
                success: false,
                message: 'فشل حفظ المنشور'
            };
        }
    } catch (error) {
        return {
            success: false,
            message: `خطأ: ${error.message}`
        };
    }
};

// إضافة حساب جديد
const addAccount = (args) => {
    try {
        const accountId = args[1];
        let name = args[2];
        let token = args[3];

        // إذا كان الاسم محاط بعلامات تنصيص
        if (name && name.startsWith('"')) {
            const nameEndIndex = args.findIndex((arg, i) => i > 2 && arg.endsWith('"'));
            if (nameEndIndex !== -1) {
                name = args.slice(2, nameEndIndex + 1).join(' ').replace(/"/g, '');
                token = args[nameEndIndex + 1];
            }
        }

        if (!accountId || !name || !token) {
            return {
                success: false,
                message: 'الرجاء إدخال جميع المعاملات المطلوبة\nالصيغة: !addaccount <account_id> <name> <token>'
            };
        }

        // تحميل البيانات
        const accounts = loadData('accounts.json');

        // التحقق من عدم وجود الحساب
        if (accounts[accountId]) {
            return {
                success: false,
                message: `الحساب ${accountId} موجود بالفعل. استخدم ID مختلف.`
            };
        }

        // إنشاء حساب جديد
        accounts[accountId] = {
            name: name,
            token: token,
            createdAt: new Date().toISOString()
        };

        if (saveData('accounts.json', accounts)) {
            return {
                success: true,
                message: `تم إضافة الحساب بنجاح!\n\n**ID:** \`${accountId}\`\n**الاسم:** ${name}\n\n⚠️ سيتم تسجيل دخول الحساب تلقائياً عند إعادة تشغيل البوت.`,
                accountId: accountId,
                needsRestart: true
            };
        } else {
            return {
                success: false,
                message: 'فشل حفظ الحساب'
            };
        }
    } catch (error) {
        return {
            success: false,
            message: `خطأ: ${error.message}`
        };
    }
};

// تبديل حالة المنشور
const togglePost = (postId) => {
    try {
        const posts = loadData('posts.json');
        const post = posts.find(p => p.id === postId);

        if (!post) {
            return {
                success: false,
                message: 'المنشور غير موجود'
            };
        }

        post.enabled = !post.enabled;

        if (saveData('posts.json', posts)) {
            return {
                success: true,
                message: `تم ${post.enabled ? 'تفعيل' : 'تعطيل'} المنشور: ${post.title}`,
                post: post
            };
        } else {
            return {
                success: false,
                message: 'فشل حفظ التغييرات'
            };
        }
    } catch (error) {
        return {
            success: false,
            message: `خطأ: ${error.message}`
        };
    }
};

// حذف منشور
const deletePost = (postId) => {
    try {
        const posts = loadData('posts.json');
        const postIndex = posts.findIndex(p => p.id === postId);

        if (postIndex === -1) {
            return {
                success: false,
                message: 'المنشور غير موجود'
            };
        }

        const deletedPost = posts.splice(postIndex, 1)[0];

        if (saveData('posts.json', posts)) {
            return {
                success: true,
                message: `تم حذف المنشور: ${deletedPost.title}`,
                postId: postId
            };
        } else {
            return {
                success: false,
                message: 'فشل حفظ التغييرات'
            };
        }
    } catch (error) {
        return {
            success: false,
            message: `خطأ: ${error.message}`
        };
    }
};

// حذف حساب
const deleteAccount = (accountId) => {
    try {
        const accounts = loadData('accounts.json');
        const posts = loadData('posts.json');

        if (!accounts[accountId]) {
            return {
                success: false,
                message: 'الحساب غير موجود'
            };
        }

        // التحقق من عدم وجود منشورات تستخدم هذا الحساب
        const accountPosts = posts.filter(p => p.accountId === accountId);
        if (accountPosts.length > 0) {
            return {
                success: false,
                message: `لا يمكن حذف الحساب. يوجد ${accountPosts.length} منشور يستخدم هذا الحساب. احذف المنشورات أولاً.`
            };
        }

        const accountName = accounts[accountId].name;
        delete accounts[accountId];

        if (saveData('accounts.json', accounts)) {
            return {
                success: true,
                message: `تم حذف الحساب: ${accountName}`,
                accountId: accountId
            };
        } else {
            return {
                success: false,
                message: 'فشل حفظ التغييرات'
            };
        }
    } catch (error) {
        return {
            success: false,
            message: `خطأ: ${error.message}`
        };
    }
};

// تحديث منشور
const updatePost = (postId, field, value) => {
    try {
        const posts = loadData('posts.json');
        const post = posts.find(p => p.id === postId);

        if (!post) {
            return {
                success: false,
                message: 'المنشور غير موجود'
            };
        }

        // الحقول القابلة للتحديث
        const allowedFields = ['title', 'content', 'interval', 'channelId'];
        if (!allowedFields.includes(field)) {
            return {
                success: false,
                message: `الحقل ${field} غير قابل للتحديث. استخدم أحد: ${allowedFields.join(', ')}`
            };
        }

        post[field] = value;
        post.updatedAt = new Date().toISOString();

        if (saveData('posts.json', posts)) {
            return {
                success: true,
                message: `تم تحديث المنشور: ${post.title}`,
                post: post
            };
        } else {
            return {
                success: false,
                message: 'فشل حفظ التغييرات'
            };
        }
    } catch (error) {
        return {
            success: false,
            message: `خطأ: ${error.message}`
        };
    }
};

module.exports = {
    addPost,
    addAccount,
    togglePost,
    deletePost,
    deleteAccount,
    updatePost,
    loadData,
    saveData
};
