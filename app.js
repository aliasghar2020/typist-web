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

// حالت فعلی
let currentMode = localStorage.getItem('typistMode') || 'fa-to-en';

// ===== دیکشنری UI =====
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
    localStorage.setItem('typistMode', currentMode);
    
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
    
    if (isRecording) {
        stopRecording();
    }
    
    if (isSpeaking) {
        synth.cancel();
        isSpeaking = false;
        speakBtn.classList.remove('playing');
    }
    
    textArea.textContent = t('placeholder');
    finalText = '';
    translationSection.style.display = 'none';
    translatedText.textContent = '';
    
    setRecognitionLang();
    updateUI();
    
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
