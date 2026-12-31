// ===== عناصر DOM =====
const micButton = document.getElementById('micButton');
const copyBtn = document.getElementById('copyBtn');
const shareBtn = document.getElementById('shareBtn');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const translateBtn = document.getElementById('translateBtn');
const translationSection = document.getElementById('translationSection');
const translatedText = document.getElementById('translatedText');
const copyTranslationBtn = document.getElementById('copyTranslationBtn');
const speakBtn = document.getElementById('speakBtn');
const textArea = document.getElementById('transcribedText');
const status = document.getElementById('status');
const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const connectionStatus = document.getElementById('connectionStatus');
const statusIcon = document.getElementById('statusIcon');
const statusText = document.getElementById('statusText');
const langToggleBtn = document.getElementById('langToggleBtn');
const langIcon = document.getElementById('langIcon');
const langText = document.getElementById('langText');
const appTitle = document.getElementById('appTitle');
const transTitle = document.getElementById('transTitle');
const bannerText = document.getElementById('bannerText');

// ===== متغیرهای اصلی =====
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isRecording = false;
let finalText = '';
let isOnline = navigator.onLine;

// متغیرهای TTS
const synth = window.speechSynthesis;
let isSpeaking = false;

// حالت فعلی: 'fa-to-en' یا 'en-to-fa'
let currentMode = localStorage.getItem('typistMode') || 'fa-to-en';

// ===== دیکشنری رابط کاربری =====
const ui = {
    'fa-to-en': {
        title: 'تایپیست',
        langIcon: '🇮🇷→🇬🇧',
        langText: 'تغییر به انگلیسی',
        onlineStatus: 'آنلاین - فارسی → انگلیسی',
        offlineStatus: 'آفلاین - مدل محلی فارسی',
        micStart: '🎤 شروع ضبط',
        micStop: '⏹️ توقف',
        listening: '🌐 در حال گوش دادن...',
        listeningOffline: '📴 در حال گوش دادن (آفلاین)...',
        ready: '✅ آماده! دکمه میکروفون را بزنید.',
        recordingStopped: '✅ ضبط متوقف شد.',
        copy: '📋 کپی',
        share: '📤 اشتراک',
        save: '💾 ذخیره',
        clear: '🗑️ پاک',
        translateBtn: '🌐 ترجمه به انگلیسی',
        transTitle: '🌐 ترجمه انگلیسی',
        copyTrans: '📋 کپی ترجمه',
        noTextCopy: '⚠️ متنی برای کپی نیست.',
        copied: '📋 کپی شد!',
        noTextShare: '⚠️ متنی برای اشتراک نیست.',
        shared: '📤 به اشتراک گذاشته شد!',
        whatsappOpened: '📤 واتساپ باز شد!',
        noTextSave: '⚠️ متنی برای ذخیره نیست.',
        saved: '💾 ذخیره شد!',
        cleared: '✅ پاک شد.',
        historyCleared: '🗑️ تاریخچه پاک شد.',
        noTextTranslate: '⚠️ متنی برای ترجمه نیست.',
        translating: '⏳ در حال ترجمه...',
        transDone: '✅ ترجمه انجام شد!',
        transError: '❌ خطا در ترجمه: ',
        needsInternet: '📴 ترجمه به اینترنت نیاز دارد.',
        placeholder: 'متن اینجا ظاهر می‌شود...',
        bannerText: 'نصب تایپیست روی گوشی',
        browserNotSupported: '⚠️ مرورگر شما پشتیبانی نمی‌کند. از Chrome استفاده کنید.',
        micDenied: '❌ دسترسی به میکروفون رد شد.',
        networkError: '⚠️ خطای شبکه.',
        offlineTip: '📴 آفلاین: بسته فارسی را دانلود کنید.',
        copyFailed: '❌ کپی ناموفق بود.',
        loaded: '📥 بارگذاری شد!',
        deleted: '🗑️ حذف شد.',
        speakBtn: '🔊 خواندن متن',
        speaking: '🔊 در حال خواندن...',
        stopSpeak: '⏹️ توقف',
        noTextSpeak: '⚠️ متنی برای خواندن نیست.',
        ttsError: '❌ خطا در خواندن متن.'
    },
    'en-to-fa': {
        title: 'Typist',
        langIcon: '🇬🇧→🇮🇷',
        langText: 'Switch to Persian',
        onlineStatus: 'Online - English → Persian',
        offlineStatus: 'Offline - Local English Model',
        micStart: '🎤 Start Recording',
        micStop: '⏹️ Stop',
        listening: '🌐 Listening...',
        listeningOffline: '📴 Listening (Offline)...',
        ready: '✅ Ready! Press the mic button.',
        recordingStopped: '✅ Recording stopped.',
        copy: '📋 Copy',
        share: '📤 Share',
        save: '💾 Save',
        clear: '🗑️ Clear',
        translateBtn: '🌐 Translate to Persian',
        transTitle: '🌐 Persian Translation',
        copyTrans: '📋 Copy Translation',
        noTextCopy: '⚠️ No text to copy.',
        copied: '📋 Copied!',
        noTextShare: '⚠️ No text to share.',
        shared: '📤 Shared!',
        whatsappOpened: '📤 WhatsApp opened!',
        noTextSave: '⚠️ No text to save.',
        saved: '💾 Saved!',
        cleared: '✅ Cleared.',
        historyCleared: '🗑️ History cleared.',
        noTextTranslate: '⚠️ No text to translate.',
        translating: '⏳ Translating...',
        transDone: '✅ Translation done!',
        transError: '❌ Translation error: ',
        needsInternet: '📴 Translation requires internet.',
        placeholder: 'Text will appear here...',
        bannerText: 'Install Typist on phone',
        browserNotSupported: '⚠️ Browser not supported. Use Chrome.',
        micDenied: '❌ Microphone access denied.',
        networkError: '⚠️ Network error.',
        offlineTip: '📴 Offline: Download language pack.',
        copyFailed: '❌ Copy failed.',
        loaded: '📥 Loaded!',
        deleted: '🗑️ Deleted.',
        speakBtn: '🔊 Read Text',
        speaking: '🔊 Speaking...',
        stopSpeak: '⏹️ Stop',
        noTextSpeak: '⚠️ No text to read.',
        ttsError: '❌ TTS error.'
    }
};

// ===== توابع کمکی =====
function t(key) {
    return ui[currentMode][key] || ui['fa-to-en'][key];
}

function updateUI() {
    // ذخیره حالت
    localStorage.setItem('typistMode', currentMode);
    
    // به‌روزرسانی تمام عناصر UI
    appTitle.textContent = t('title');
    langIcon.textContent = t('langIcon');
    langText.textContent = t('langText');
    micButton.textContent = isRecording ? t('micStop') : t('micStart');
    copyBtn.textContent = t('copy');
    shareBtn.textContent = t('share');
    saveBtn.textContent = t('save');
    clearBtn.textContent = t('clear');
    translateBtn.textContent = t('translateBtn');
    transTitle.textContent = t('transTitle');
    copyTranslationBtn.textContent = t('copyTrans');
    bannerText.textContent = t('bannerText');
    speakBtn.textContent = t('speakBtn');
    
    // جهت متن
    if (currentMode === 'en-to-fa') {
        document.documentElement.dir = 'ltr';
        document.documentElement.lang = 'en';
        textArea.style.direction = 'ltr';
        textArea.style.textAlign = 'left';
    } else {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'fa';
        textArea.style.direction = 'rtl';
        textArea.style.textAlign = 'right';
    }
    
    updateConnectionStatus();
    
    if (!isRecording && !isSpeaking) {
        status.textContent = t('ready');
        status.style.color = 'green';
    }
}

function updateConnectionStatus() {
    isOnline = navigator.onLine;
    if (isOnline) {
        connectionStatus.className = 'status-bar online';
        statusIcon.textContent = '🌐';
        statusText.textContent = t('onlineStatus');
    } else {
        connectionStatus.className = 'status-bar offline';
        statusIcon.textContent = '📴';
        statusText.textContent = t('offlineStatus');
    }
}

// ===== راه‌اندازی اولیه =====
window.addEventListener('online', updateConnectionStatus);
window.addEventListener('offline', updateConnectionStatus);
updateConnectionStatus();

if (SpeechRecognition) {
    setupRecognition();
    updateUI();
} else {
    status.textContent = t('browserNotSupported');
    status.style.color = 'orange';
    micButton.disabled = true;
}

function setupRecognition() {
    recognition = new SpeechRecognition();
    setRecognitionLang();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalText += transcript + ' ';
            } else {
                interim += transcript;
            }
        }
        textArea.textContent = (finalText + interim).trim();
    };

    recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
            status.textContent = t('micDenied');
            stopRecording();
        } else if (event.error === 'network') {
            status.textContent = isOnline ? t('networkError') : t('offlineTip');
        }
    };

    recognition.onend = () => {
        if (isRecording) {
            try { recognition.start(); } catch (e) {}
        }
    };
}

function setRecognitionLang() {
    if (!recognition) return;
    recognition.lang = currentMode === 'fa-to-en' ? 'fa-IR' : 'en-US';
}

// ===== دکمه تغییر زبان =====
langToggleBtn.addEventListener('click', () => {
    currentMode = currentMode === 'fa-to-en' ? 'en-to-fa' : 'fa-to-en';
    
    // ریست کردن ضبط اگر فعال باشد
    if (isRecording) {
        stopRecording();
    }
    
    // توقف خواندن اگر فعال باشد
    if (isSpeaking) {
        synth.cancel();
        isSpeaking = false;
        speakBtn.classList.remove('playing');
    }
    
    // پاک کردن متن و ترجمه
    textArea.textContent = t('placeholder');
    finalText = '';
    translationSection.style.display = 'none';
    translatedText.textContent = '';
    
    // به‌روزرسانی زبان تشخیص گفتار
    setRecognitionLang();
    
    // به‌روزرسانی UI
    updateUI();
    
    // انیمیشن کوچک
    langToggleBtn.style.transform = 'scale(0.95)';
    setTimeout(() => { langToggleBtn.style.transform = 'scale(1)'; }, 150);
});

// ===== دکمه میکروفون =====
micButton.addEventListener('click', () => {
    if (!recognition) return;
    if (isRecording) {
        stopRecording();
    } else {
        finalText = '';
        textArea.textContent = '';
        translationSection.style.display = 'none';
        translatedText.textContent = '';
        try {
            recognition.start();
            isRecording = true;
            micButton.textContent = t('micStop');
            micButton.classList.add('recording');
            status.textContent = isOnline ? t('listening') : t('listeningOffline');
            status.style.color = '#666';
        } catch (e) {
            status.textContent = '❌ Error: ' + e.message;
        }
    }
});

function stopRecording() {
    isRecording = false;
    try { recognition.stop(); } catch (e) {}
    micButton.textContent = t('micStart');
    micButton.classList.remove('recording');
    status.textContent = t('recordingStopped');
    status.style.color = 'green';
}

// ===== دکمه کپی =====
copyBtn.addEventListener('click', () => {
    const text = textArea.textContent;
    if (!text || text.includes(t('placeholder'))) {
        status.textContent = t('noTextCopy');
        return;
    }
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            status.textContent = t('copied');
            status.style.color = 'green';
        }).catch(() => fallbackCopy(text));
    } else {
        fallbackCopy(text);
    }
});

// ===== دکمه اشتراک =====
shareBtn.addEventListener('click', async () => {
    const text = textArea.textContent;
    if (!text || text.includes(t('placeholder'))) {
        status.textContent = t('noTextShare');
        return;
    }
    if (navigator.share) {
        try {
            await navigator.share({ title: t('title'), text: text });
            status.textContent = t('shared');
            status.style.color = 'green';
        } catch (err) {
            if (err.name !== 'AbortError') {
                status.textContent = '❌ Error: ' + err.message;
            }
        }
    } else {
        const url = 'https://wa.me/?text=' + encodeURIComponent(text);
        window.open(url, '_blank');
        status.textContent = t('whatsappOpened');
        status.style.color = 'green';
    }
});

// ===== دکمه ذخیره =====
saveBtn.addEventListener('click', () => {
    const text = textArea.textContent;
    if (!text || text.includes(t('placeholder'))) {
        status.textContent = t('noTextSave');
        return;
    }
    try {
        const history = JSON.parse(localStorage.getItem('typistHistory') || '[]');
        const now = new Date();
        const dateStr = now.toLocaleDateString(currentMode === 'fa-to-en' ? 'fa-IR' : 'en-US') + ' ' + 
                       now.toLocaleTimeString(currentMode === 'fa-to-en' ? 'fa-IR' : 'en-US', {hour: '2-digit', minute: '2-digit'});
        
        const modeLabel = currentMode === 'fa-to-en' ? '[FA→EN]' : '[EN→FA]';
        
        history.unshift({ 
            text: text, 
            date: dateStr, 
            id: Date.now(),
            mode: currentMode 
        });
        if (history.length > 50) history.pop();
        localStorage.setItem('typistHistory', JSON.stringify(history));
        loadHistory();
        status.textContent = t('saved');
        status.style.color = 'green';
    } catch (e) {
        status.textContent = '❌ Save error.';
    }
});

// ===== دکمه پاک کردن =====
clearBtn.addEventListener('click', () => {
    textArea.textContent = t('placeholder');
    finalText = '';
    translationSection.style.display = 'none';
    translatedText.textContent = '';
    status.textContent = t('cleared');
    status.style.color = 'green';
});

// ===== دکمه حذف تاریخچه =====
clearHistoryBtn.addEventListener('click', () => {
    if (window.confirm(currentMode === 'fa-to-en' ? 'همه تاریخچه حذف شود؟' : 'Clear all history?')) {
        localStorage.removeItem('typistHistory');
        loadHistory();
        status.textContent = t('historyCleared');
    }
});

// ===== دکمه ترجمه =====
translateBtn.addEventListener('click', async () => {
    const text = textArea.textContent;
    if (!text || text.includes(t('placeholder'))) {
        status.textContent = t('noTextTranslate');
        status.style.color = 'orange';
        return;
    }
    
    if (!isOnline) {
        status.textContent = t('needsInternet');
        status.style.color = 'orange';
        return;
    }
    
    translateBtn.disabled = true;
    translateBtn.textContent = t('translating');
    status.textContent = t('translating');
    status.style.color = 'blue';
    
    try {
        const langPair = currentMode === 'fa-to-en' ? 'fa|en' : 'en|fa';
        const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`);
        const data = await response.json();
        
        if (data.responseStatus === 200) {
            const translated = data.responseData.translatedText;
            translatedText.textContent = translated;
            
            // تنظیم جهت متن ترجمه
            if (currentMode === 'fa-to-en') {
                translatedText.style.direction = 'ltr';
                translatedText.style.textAlign = 'left';
            } else {
                translatedText.style.direction = 'rtl';
                translatedText.style.textAlign = 'right';
            }
            
            translationSection.style.display = 'block';
            status.textContent = t('transDone');
            status.style.color = 'green';
        } else {
            throw new Error('Translation failed');
        }
    } catch (error) {
        status.textContent = t('transError') + error.message;
        status.style.color = 'red';
    } finally {
        translateBtn.disabled = false;
        translateBtn.textContent = t('translateBtn');
    }
});

// ===== دکمه کپی ترجمه =====
copyTranslationBtn.addEventListener('click', () => {
    const text = translatedText.textContent;
    if (!text) {
        status.textContent = t('noTextCopy');
        return;
    }
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            status.textContent = t('copied');
            status.style.color = 'green';
        }).catch(() => fallbackCopy(text));
    } else {
        fallbackCopy(text);
    }
});

// ===== دکمه خواندن متن (TTS) =====
if (speakBtn) {
    speakBtn.addEventListener('click', () => {
        // اگر در حال خواندن است، متوقف کن
        if (isSpeaking) {
            synth.cancel();
            isSpeaking = false;
            speakBtn.textContent = t('speakBtn');
            speakBtn.classList.remove('playing');
            if (!isRecording) {
                status.textContent = t('ready');
                status.style.color = 'green';
            }
            return;
        }

        const text = textArea.textContent;
        if (!text || text.includes(t('placeholder'))) {
            status.textContent = t('noTextSpeak');
            return;
        }

        // تشخیص خودکار زبان متن
        let lang = currentMode === 'fa-to-en' ? 'fa-IR' : 'en-US';
        
        // اگر متن انگلیسی در حالت فارسی بود (یا برعکس)، زبان را اصلاح کن
        const hasPersianChars = /[\u0600-\u06FF]/.test(text);
        const hasLatinChars = /[a-zA-Z]/.test(text);
        
        if (hasPersianChars && !hasLatinChars) lang = 'fa-IR';
        else if (hasLatinChars && !hasPersianChars) lang = 'en-US';
        // اگر ترکیبی بود، از زبان پیش‌فرض مود استفاده کن

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = 0.9; // کمی آهسته‌تر برای وضوح بیشتر
        utterance.pitch = 1;

        utterance.onstart = () => {
            isSpeaking = true;
            speakBtn.textContent = t('stopSpeak');
            speakBtn.classList.add('playing');
            status.textContent = t('speaking');
            status.style.color = '#667eea';
        };

        utterance.onend = () => {
            isSpeaking = false;
            speakBtn.textContent = t('speakBtn');
            speakBtn.classList.remove('playing');
            if (!isRecording) {
                status.textContent = t('ready');
                status.style.color = 'green';
            }
        };

        utterance.onerror = () => {
            isSpeaking = false;
            speakBtn.textContent = t('speakBtn');
            speakBtn.classList.remove('playing');
            status.textContent = t('ttsError');
            status.style.color = 'red';
        };

        synth.speak(utterance);
    });
}

// ===== بارگذاری تاریخچه =====
function loadHistory() {
    if (!historySection || !historyList) return;
    let history = [];
    try { history = JSON.parse(localStorage.getItem('typistHistory') || '[]'); } catch (e) { history = []; }
    
    if (history.length === 0) {
        historySection.style.display = 'none';
        return;
    }
    
    historySection.style.display = 'block';
    historyList.innerHTML = '';
    
    history.forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        const modeBadge = item.mode === 'fa-to-en' ? '🇮🇷→🇬🇧' : '🇬🇧→🇮🇷';
        div.innerHTML = `
            <div class="history-text">${modeBadge} ${item.text}</div>
            <div class="history-date">${item.date}</div>
            <div class="history-actions">
                <button class="load-btn" data-id="${item.id}">📥 Load</button>
                <button class="delete-btn" data-id="${item.id}">🗑️ Delete</button>
            </div>
        `;
        historyList.appendChild(div);
    });
    
    document.querySelectorAll('.load-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            const item = history.find(h => h.id === id);
            if (item) {
                // تغییر حالت به حالت ذخیره شده
                if (item.mode !== currentMode) {
                    currentMode = item.mode;
                    setRecognitionLang();
                }
                textArea.textContent = item.text;
                finalText = item.text + ' ';
                updateUI();
                status.textContent = t('loaded');
                status.style.color = 'green';
            }
        });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            const newHistory
