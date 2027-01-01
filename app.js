// ===== نمایش خطاها روی صفحه =====
window.onerror = function(msg, url, line) {
    const s = document.getElementById('status');
    if (s) {
        s.textContent = '❌ خطا: ' + msg + ' (خط ' + line + ')';
        s.style.color = 'red';
    }
    return false;
};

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
const inputLanguage = document.getElementById('inputLanguage');
const outputLanguage = document.getElementById('outputLanguage');
const inputLangLabel = document.getElementById('inputLangLabel');
const outputLangLabel = document.getElementById('outputLangLabel');
const appTitle = document.getElementById('appTitle');
const transTitle = document.getElementById('transTitle');
const bannerText = document.getElementById('bannerText');

// ===== متغیرهای اصلی =====
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isRecording = false;
let finalText = '';
let isOnline = navigator.onLine;

// TTS
const synth = window.speechSynthesis;
let isSpeaking = false;
let currentAudio = null;
let stopRequested = false;

// بارگذاری زبان‌های ذخیره شده
let savedInputLang = localStorage.getItem('inputLanguage') || 'fa-IR';
let savedOutputLang = localStorage.getItem('outputLanguage') || 'en-US';

if (inputLanguage) inputLanguage.value = savedInputLang;
if (outputLanguage) outputLanguage.value = savedOutputLang;

// ===== نام زبان‌ها =====
const langNames = {
    'fa-IR': 'فارسی', 'en-US': 'انگلیسی', 'ar-SA': 'عربی',
    'tr-TR': 'ترکی', 'fr-FR': 'فرانسوی', 'de-DE': 'آلمانی',
    'es-ES': 'اسپانیایی', 'ru-RU': 'روسی', 'zh-CN': 'چینی', 'ja-JP': 'ژاپنی'
};

// ===== دیکشنری UI =====
const ui = {
    'fa': {
        title: 'تایپیست', inputLangLabel: '🎤 زبان ورودی:', outputLangLabel: '🌐 زبان خروجی:',
        onlineStatus: 'آنلاین', offlineStatus: 'آفلاین',
        micStart: '🎤 شروع ضبط', micStop: '⏹️ توقف',
        listening: '🌐 در حال گوش دادن...', listeningOffline: '📴 در حال گوش دادن (آفلاین)...',
        ready: '✅ آماده! دکمه میکروفون را بزنید.', recordingStopped: '✅ ضبط متوقف شد.',
        copy: '📋 کپی', share: '📤 اشتراک', save: '💾 ذخیره', clear: '🗑️ پاک',
        translateBtn: '🌐 ترجمه', transTitle: '🌐 ترجمه', copyTrans: '📋 کپی ترجمه',
        noTextCopy: '⚠️ متنی برای کپی نیست.', copied: '📋 کپی شد!',
        noTextShare: '⚠️ متنی برای اشتراک نیست.', shared: '📤 به اشتراک گذاشته شد!',
        whatsappOpened: '📤 واتساپ باز شد!', noTextSave: '⚠️ متنی برای ذخیره نیست.',
        saved: '💾 ذخیره شد!', cleared: '✅ پاک شد.', historyCleared: '🗑️ تاریخچه پاک شد.',
        noTextTranslate: '⚠️ متنی برای ترجمه نیست.', translating: '⏳ در حال ترجمه...',
        transDone: '✅ ترجمه انجام شد!', transError: '❌ خطا در ترجمه: ',
        needsInternet: '📴 ترجمه به اینترنت نیاز دارد.',
        placeholder: 'متن اینجا ظاهر می‌شود...', bannerText: 'نصب تایپیست روی گوشی',
        browserNotSupported: '⚠️ مرورگر شما پشتیبانی نمی‌کند. از Chrome استفاده کنید.',
        micDenied: '❌ دسترسی به میکروفون رد شد.', networkError: '⚠️ خطای شبکه.',
        offlineTip: '📴 آفلاین: بسته زبان را دانلود کنید.', copyFailed: '❌ کپی ناموفق بود.',
        loaded: '📥 بارگذاری شد!', speakBtn: '🔊 خواندن متن', speaking: '🔊 در حال خواندن...',
        stopSpeak: '⏹️ توقف', noTextSpeak: '⚠️ متنی برای خواندن نیست.',
        ttsError: '❌ خطا در خواندن متن.', ttsFallback: '🔊 استفاده از موتور محلی...',
        confirmClearHistory: 'همه تاریخچه حذف شود؟',
        ttsTrying: '🔊 در حال تلاش...', ttsSuccess: '✅ صدا پخش شد!',
        ttsAllFailed: '❌ هیچ سرویس TTS در دسترس نیست.'
    },
    'en': {
        title: 'Typist', inputLangLabel: '🎤 Input Language:', outputLangLabel: '🌐 Output Language:',
        onlineStatus: 'Online', offlineStatus: 'Offline',
        micStart: '🎤 Start Recording', micStop: '⏹️ Stop',
        listening: '🌐 Listening...', listeningOffline: '📴 Listening (Offline)...',
        ready: '✅ Ready! Press the mic button.', recordingStopped: '✅ Recording stopped.',
        copy: '📋 Copy', share: '📤 Share', save: '💾 Save', clear: '🗑️ Clear',
        translateBtn: '🌐 Translate', transTitle: '🌐 Translation', copyTrans: '📋 Copy Translation',
        noTextCopy: '⚠️ No text to copy.', copied: '📋 Copied!',
        noTextShare: '⚠️ No text to share.', shared: '📤 Shared!',
        whatsappOpened: '📤 WhatsApp opened!', noTextSave: '⚠️ No text to save.',
        saved: '💾 Saved!', cleared: '✅ Cleared.', historyCleared: '🗑️ History cleared.',
        noTextTranslate: '⚠️ No text to translate.', translating: '⏳ Translating...',
        transDone: '✅ Translation done!', transError: '❌ Translation error: ',
        needsInternet: '📴 Translation requires internet.',
        placeholder: 'Text will appear here...', bannerText: 'Install Typist on phone',
        browserNotSupported: '⚠️ Browser not supported. Use Chrome.',
        micDenied: '❌ Microphone access denied.', networkError: '⚠️ Network error.',
        offlineTip: '📴 Offline: Download language pack.', copyFailed: '❌ Copy failed.',
        loaded: '📥 Loaded!', speakBtn: '🔊 Read Text', speaking: '🔊 Speaking...',
        stopSpeak: '⏹️ Stop', noTextSpeak: '⚠️ No text to read.',
        ttsError: '❌ TTS error.', ttsFallback: '🔊 Using local engine...',
        confirmClearHistory: 'Clear all history?',
        ttsTrying: '🔊 Trying...', ttsSuccess: '✅ Audio played!',
        ttsAllFailed: '❌ No TTS service available.'
    }
};

function getUILang() {
    const inputLang = inputLanguage ? inputLanguage.value : 'fa-IR';
    return inputLang === 'fa-IR' ? 'fa' : 'en';
}

function t(key) {
    const uiLang = getUILang();
    return ui[uiLang][key] || ui['fa'][key];
}

function updateUI() {
    if (appTitle) appTitle.textContent = t('title');
    if (inputLangLabel) inputLangLabel.textContent = t('inputLangLabel');
    if (outputLangLabel) outputLangLabel.textContent = t('outputLangLabel');
    if (micButton) micButton.textContent = isRecording ? t('micStop') : t('micStart');
    if (copyBtn) copyBtn.textContent = t('copy');
    if (shareBtn) shareBtn.textContent = t('share');
    if (saveBtn) saveBtn.textContent = t('save');
    if (clearBtn) clearBtn.textContent = t('clear');
    if (translateBtn) translateBtn.textContent = t('translateBtn');
    if (transTitle) transTitle.textContent = t('transTitle');
    if (copyTranslationBtn) copyTranslationBtn.textContent = t('copyTrans');
    if (bannerText) bannerText.textContent = t('bannerText');
    if (speakBtn && !isSpeaking) speakBtn.textContent = t('speakBtn');
    
    updateConnectionStatus();
    
    if (!isRecording && !isSpeaking && status) {
        status.textContent = t('ready');
        status.style.color = 'green';
    }
}

function updateConnectionStatus() {
    isOnline = navigator.onLine;
    if (connectionStatus) {
        const inputLang = inputLanguage ? inputLanguage.value : 'fa-IR';
        const outputLang = outputLanguage ? outputLanguage.value : 'en-US';
        const inputName = langNames[inputLang] || inputLang;
        const outputName = langNames[outputLang] || outputLang;
        
        if (isOnline) {
            connectionStatus.className = 'status-bar online';
            if (statusIcon) statusIcon.textContent = '🌐';
            if (statusText) statusText.textContent = `${t('onlineStatus')} - ${inputName} → ${outputName}`;
        } else {
            connectionStatus.className = 'status-bar offline';
            if (statusIcon) statusIcon.textContent = '📴';
            if (statusText) statusText.textContent = `${t('offlineStatus')} - ${inputName}`;
        }
    }
}

// ===== راه‌اندازی اولیه =====
try {
    window.addEventListener('online', updateConnectionStatus);
    window.addEventListener('offline', updateConnectionStatus);
    updateConnectionStatus();

    if (SpeechRecognition) {
        setupRecognition();
    } else {
        if (status) { status.textContent = t('browserNotSupported'); status.style.color = 'orange'; }
        if (micButton) micButton.disabled = true;
    }
    updateUI();
} catch (e) {
    if (status) { status.textContent = '❌ خطای اولیه: ' + e.message; status.style.color = 'red'; }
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
        if (textArea) textArea.textContent = (finalText + interim).trim();
    };

    recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
            if (status) status.textContent = t('micDenied');
            stopRecording();
        } else if (event.error === 'network') {
            if (status) status.textContent = isOnline ? t('networkError') : t('offlineTip');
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
    const inputLang = inputLanguage ? inputLanguage.value : 'fa-IR';
    recognition.lang = inputLang;
}

// ===== تغییر زبان ورودی =====
if (inputLanguage) {
    inputLanguage.addEventListener('change', () => {
        localStorage.setItem('inputLanguage', inputLanguage.value);
        setRecognitionLang();
        updateConnectionStatus();
        updateUI();
    });
}

// ===== تغییر زبان خروجی =====
if (outputLanguage) {
    outputLanguage.addEventListener('change', () => {
        localStorage.setItem('outputLanguage', outputLanguage.value);
        updateConnectionStatus();
        updateUI();
    });
}

// ===== دکمه میکروفون =====
if (micButton) {
    micButton.addEventListener('click', () => {
        if (!recognition) return;
        if (isRecording) {
            stopRecording();
        } else {
            finalText = '';
            if (textArea) textArea.textContent = '';
            if (translationSection) translationSection.style.display = 'none';
            if (translatedText) translatedText.textContent = '';
            try {
                recognition.start();
                isRecording = true;
                micButton.textContent = t('micStop');
                micButton.classList.add('recording');
                if (status) {
                    status.textContent = isOnline ? t('listening') : t('listeningOffline');
                    status.style.color = '#666';
                }
            } catch (e) {
                if (status) status.textContent = '❌ Error: ' + e.message;
            }
        }
    });
}

function stopRecording() {
    isRecording = false;
    try { recognition.stop(); } catch (e) {}
    if (micButton) {
        micButton.textContent = t('micStart');
        micButton.classList.remove('recording');
    }
    if (status) { status.textContent = t('recordingStopped'); status.style.color = 'green'; }
}

// ===== دکمه کپی =====
if (copyBtn) {
    copyBtn.addEventListener('click', () => {
        const text = textArea.textContent;
        if (!text || text.includes(t('placeholder'))) {
            if (status) status.textContent = t('noTextCopy');
            return;
        }
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                if (status) { status.textContent = t('copied'); status.style.color = 'green'; }
            }).catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
    });
}

// ===== دکمه اشتراک =====
if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
        const text = textArea.textContent;
        if (!text || text.includes(t('placeholder'))) {
            if (status) status.textContent = t('noTextShare');
            return;
        }
        if (navigator.share) {
            try {
                await navigator.share({ title: t('title'), text: text });
                if (status) { status.textContent = t('shared'); status.style.color = 'green'; }
            } catch (err) {
                if (err.name !== 'AbortError') {
                    if (status) status.textContent = '❌ Error: ' + err.message;
                }
            }
        } else {
            const url = 'https://wa.me/?text=' + encodeURIComponent(text);
            window.open(url, '_blank');
            if (status) { status.textContent = t('whatsappOpened'); status.style.color = 'green'; }
        }
    });
}

// ===== دکمه ذخیره =====
if (saveBtn) {
    saveBtn.addEventListener('click', () => {
        const text = textArea.textContent;
        if (!text || text.includes(t('placeholder'))) {
            if (status) status.textContent = t('noTextSave');
            return;
        }
        try {
            const history = JSON.parse(localStorage.getItem('typistHistory') || '[]');
            const now = new Date();
            const inputLang = inputLanguage ? inputLanguage.value : 'fa-IR';
            const outputLang = outputLanguage ? outputLanguage.value : 'en-US';
            const loc = inputLang === 'fa-IR' ? 'fa-IR' : 'en-US';
            const dateStr = now.toLocaleDateString(loc) + ' ' + now.toLocaleTimeString(loc, {hour: '2-digit', minute: '2-digit'});
            history.unshift({ text: text, date: dateStr, id: Date.now(), inputLang, outputLang });
            if (history.length > 50) history.pop();
            localStorage.setItem('typistHistory', JSON.stringify(history));
            loadHistory();
            if (status) { status.textContent = t('saved'); status.style.color = 'green'; }
        } catch (e) {
            if (status) status.textContent = '❌ Save error.';
        }
    });
}

// ===== دکمه پاک کردن =====
if (clearBtn) {
    clearBtn.addEventListener('click', () => {
        if (textArea) textArea.textContent = t('placeholder');
        finalText = '';
        if (translationSection) translationSection.style.display = 'none';
        if (translatedText) translatedText.textContent = '';
        if (isSpeaking) stopSpeaking();
        if (status) { status.textContent = t('cleared'); status.style.color = 'green'; }
    });
}

// ===== دکمه حذف تاریخچه =====
if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        if (window.confirm(t('confirmClearHistory'))) {
            localStorage.removeItem('typistHistory');
            loadHistory();
            if (status) status.textContent = t('historyCleared');
        }
    });
}

// ===== دکمه ترجمه =====
if (translateBtn) {
    translateBtn.addEventListener('click', async () => {
        const text = textArea.textContent;
        if (!text || text.includes(t('placeholder'))) {
            if (status) { status.textContent = t('noTextTranslate'); status.style.color = 'orange'; }
            return;
        }
        if (!isOnline) {
            if (status) { status.textContent = t('needsInternet'); status.style.color = 'orange'; }
            return;
        }
        translateBtn.disabled = true;
        translateBtn.textContent = t('translating');
        if (status) { status.textContent = t('translating'); status.style.color = 'blue'; }
        try {
            const inputLang = inputLanguage ? inputLanguage.value : 'fa-IR';
            const outputLang = outputLanguage ? outputLanguage.value : 'en-US';
            const inputCode = inputLang.split('-')[0];
            const outputCode = outputLang.split('-')[0];
            const langPair = `${inputCode}|${outputCode}`;
            
            const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`);
            const data = await response.json();
            if (data.responseStatus === 200) {
                if (translatedText) translatedText.textContent = data.responseData.translatedText;
                if (translatedText) {
                    if (outputLang === 'fa-IR' || outputLang === 'ar-SA') {
                        translatedText.style.direction = 'rtl';
                        translatedText.style.textAlign = 'right';
                    } else {
                        translatedText.style.direction = 'ltr';
                        translatedText.style.textAlign = 'left';
                    }
                }
                if (translationSection) translationSection.style.display = 'block';
                if (status) { status.textContent = t('transDone'); status.style.color = 'green'; }
            } else {
                throw new Error('Translation failed');
            }
        } catch (error) {
            if (status) { status.textContent = t('transError') + error.message; status.style.color = 'red'; }
        } finally {
            translateBtn.disabled = false;
            translateBtn.textContent = t('translateBtn');
        }
    });
}

// ===== دکمه کپی ترجمه =====
if (copyTranslationBtn) {
    copyTranslationBtn.addEventListener('click', () => {
        const text = translatedText.textContent;
        if (!text) {
            if (status) status.textContent = t('noTextCopy');
            return;
        }
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                if (status) { status.textContent = t('copied'); status.style.color = 'green'; }
            }).catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
    });
}

// ===== توقف گفتار =====
function stopSpeaking() {
    stopRequested = true;
    if (currentAudio) {
        try { currentAudio.pause(); } catch (e) {}
        currentAudio = null;
    }
    try { synth.cancel(); } catch (e) {}
    isSpeaking = false;
    if (speakBtn) {
        speakBtn.textContent = t('speakBtn');
        speakBtn.classList.remove('playing');
    }
    if (!isRecording && status) {
        status.textContent = t('ready');
        status.style.color = 'green';
    }
}

// ===== دکمه خواندن متن (TTS) - چند سرویس با Fallback =====
if (speakBtn) {
    speakBtn.addEventListener('click', () => {
        if (isSpeaking) {
            stopSpeaking();
            return;
        }
        
        const text = textArea.textContent;
        if (!text || text.includes(t('placeholder'))) {
            if (status) status.textContent = t('noTextSpeak');
            return;
        }
        
        const inputLang = inputLanguage ? inputLanguage.value : 'fa-IR';
        
        isSpeaking = true;
        stopRequested = false;
        if (speakBtn) {
            speakBtn.textContent = t('stopSpeak');
            speakBtn.classList.add('playing');
        }
        if (status) {
            status.textContent = t('ttsTrying');
            status.style.color = '#667eea';
        }
        
        // شروع زنجیره Fallback
        speakWithFallbackChain(text, inputLang);
    });
}

// ===== زنجیره Fallback TTS =====
function speakWithFallbackChain(text, lang) {
    const services = [
        // سرویس ۱: Google Translate TTS (با client=webapp)
        () => tryGoogleTTS(text, lang),
        // سرویس ۲: StreamElements
        () => tryStreamElements(text, lang),
        // سرویس ۳: Web Speech API با voice عربی (برای فارسی)
        () => tryWebSpeechAPI(text, lang)
    ];
    
    let serviceIndex = 0;
    
    function tryNext() {
        if (stopRequested) {
            finishSpeaking();
            return;
        }
        
        if (serviceIndex >= services.length) {
            // همه سرویس‌ها شکست خوردند
            if (status) {
                status.textContent = t('ttsAllFailed');
                status.style.color = 'red';
            }
            finishSpeaking();
            return;
        }
        
        const currentService = services[serviceIndex];
        currentService(() => {
            serviceIndex++;
            tryNext();
        });
    }
    
    tryNext();
}

function finishSpeaking() {
    isSpeaking = false;
    if (speakBtn) {
        speakBtn.textContent = t('speakBtn');
        speakBtn.classList.remove('playing');
    }
    if (!isRecording && status) {
        status.textContent = t('ready');
        status.style.color = 'green';
    }
}

// ===== سرویس ۱: Google Translate TTS =====
function tryGoogleTTS(text, lang, onFail) {
    if (!isOnline) {
        onFail();
        return;
    }
    
    const chunks = text.match(/.{1,200}/g) || [text];
    let currentChunk = 0;
    let success = false;
    
    // تبدیل lang به کد دو حرفی
    const langCode = lang.split('-')[0];
    
    function playChunk() {
        if (stopRequested || currentChunk >= chunks.length) {
            if (success) {
                if (status) { status.textContent = t('ttsSuccess'); status.style.color = 'green'; }
                finishSpeaking();
            } else {
                onFail();
            }
            return;
        }
        
        const chunk = chunks[currentChunk];
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${langCode}&client=webapp&text=${encodeURIComponent(chunk)}`;
        
        fetch(url)
            .then(response => {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.blob();
            })
            .then(blob => {
                if (stopRequested) return;
                if (blob.size === 0) {
                    // پاسخ خالی = سرویس کار نمی‌کند
                    onFail();
                    return;
                }
                success = true;
                const audioUrl = URL.createObjectURL(blob);
                currentAudio = new Audio(audioUrl);
                currentAudio.onended = () => {
                    URL.revokeObjectURL(audioUrl);
                    if (!stopRequested) {
                        currentChunk++;
                        playChunk();
                    }
                };
                currentAudio.onerror = () => {
                    URL.revokeObjectURL(audioUrl);
                    onFail();
                };
                currentAudio.play().catch(() => {
                    onFail();
                });
            })
            .catch(() => {
                onFail();
            });
    }
    
    playChunk();
}

// ===== سرویس ۲: StreamElements =====
function tryStreamElements(text, lang, onFail) {
    if (!isOnline) {
        onFail();
        return;
    }
    
    const chunks = text.match(/.{1,200}/g) || [text];
    let currentChunk = 0;
    let success = false;
    
    const voiceMap = {
        'fa-IR': 'FarhadNeural', 'en-US': 'BrianNeural',
        'ar-SA': 'HamedNeural', 'tr-TR': 'EmelNeural',
        'fr-FR': 'DeniseNeural', 'de-DE': 'KatjaNeural',
        'es-ES': 'ElviraNeural', 'ru-RU': 'SvetlanaNeural',
        'zh-CN': 'XiaoxiaoNeural', 'ja-JP': 'NanamiNeural'
    };
    
    const voice = voiceMap[lang] || 'BrianNeural';
    
    function playChunk() {
        if (stopRequested || currentChunk >= chunks.length) {
            if (success) {
                if (status) { status.textContent = t('ttsSuccess'); status.style.color = 'green'; }
                finishSpeaking();
            } else {
                onFail();
            }
            return;
        }
        
        const chunk = chunks[currentChunk];
        const url = `https://api.streamelements.com/kappa/v2/speech?voice=${voice}&text=${encodeURIComponent(chunk)}`;
        
        fetch(url)
            .then(response => {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.blob();
            })
            .then(blob => {
                if (stopRequested) return;
                if (blob.size === 0) {
                    onFail();
                    return;
                }
                success = true;
                const audioUrl = URL.createObjectURL(blob);
                currentAudio = new Audio(audioUrl);
                currentAudio.onended = () => {
                    URL.revokeObjectURL(audioUrl);
                    if (!stopRequested) {
                        currentChunk++;
                        playChunk();
                    }
                };
                currentAudio.onerror = () => {
                    URL.revokeObjectURL(audioUrl);
                    onFail();
                };
                currentAudio.play().catch(() => {
                    onFail();
                });
            })
            .catch(() => {
                onFail();
            });
    }
    
    playChunk();
}

// ===== سرویس ۳: Web Speech API =====
function tryWebSpeechAPI(text, lang, onFail) {
    if (!synth) {
        onFail();
        return;
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    const voices = synth.getVoices();
    let selectedVoice = null;
    
    // اول voice با همان زبان
    selectedVoice = voices.find(v => v.lang === lang);
    
    // اگر نبود، voice با پیشوند مشابه
    if (!selectedVoice) {
        selectedVoice = voices.find(v => v.lang.startsWith(lang.split('-')[0]));
    }
    
    // اگر برای فارسی نبود، voice عربی استفاده کن (حروف مشترک)
    if (!selectedVoice && lang === 'fa-IR') {
        selectedVoice = voices.find(v => v.lang.startsWith('ar'));
    }
    
    // اگر برای عربی نبود، voice ترکی استفاده کن
    if (!selectedVoice && lang === 'ar-SA') {
        selectedVoice = voices.find(v => v.lang.startsWith('tr'));
    }
    
    if (selectedVoice) {
        utterance.voice = selectedVoice;
        console.log('✅ Using voice:', selectedVoice.name, selectedVoice.lang);
    } else {
        console.log('⚠️ No matching voice found, using default');
    }

    let started = false;
    
    utterance.onstart = () => {
        started = true;
        if (status) { status.textContent = t('ttsSuccess'); status.style.color = 'green'; }
    };
    
    utterance.onend = () => {
        finishSpeaking();
    };
    
    utterance.onerror = (event) => {
        console.error('Web Speech API error:', event);
        if (!started) {
            onFail();
        } else {
            finishSpeaking();
        }
    };
    
    try {
        synth.cancel();
        synth.speak(utterance);
        // اگر بعد از ۳ ثانیه شروع نشد، fail
        setTimeout(() => {
            if (!started && !stopRequested) {
                onFail();
            }
        }, 3000);
    } catch (e) {
        onFail();
    }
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
        const inputFlag = getFlag(item.inputLang || 'fa-IR');
        const outputFlag = getFlag(item.outputLang || 'en-US');
        div.innerHTML = `
            <div class="history-text">${inputFlag}→${outputFlag} ${item.text}</div>
            <div class="history-date">${item.date}</div>
            <div class="history-actions">
                <button class="load-btn" data-id="${item.id}">📥 بارگذاری</button>
                <button class="delete-btn" data-id="${item.id}">🗑️ حذف</button>
            </div>
        `;
        historyList.appendChild(div);
    });
    document.querySelectorAll('.load-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            const item = history.find(h => h.id === id);
            if (item) {
                if (item.inputLang && inputLanguage) inputLanguage.value = item.inputLang;
                if (item.outputLang && outputLanguage) outputLanguage.value = item.outputLang;
                localStorage.setItem('inputLanguage', item.inputLang || 'fa-IR');
                localStorage.setItem('outputLanguage', item.outputLang || 'en-US');
                setRecognitionLang();
                if (textArea) textArea.textContent = item.text;
                finalText = item.text + ' ';
                updateUI();
                if (status) { status.textContent = t('loaded'); status.style.color = 'green'; }
            }
        });
    });
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            const newHistory = history.filter(h => h.id !== id);
            localStorage.setItem('typistHistory', JSON.stringify(newHistory));
            loadHistory();
        });
    });
}

function getFlag(lang) {
    const flags = {
        'fa-IR': '🇮🇷', 'en-US': '🇬🇧', 'ar-SA': '🇸🇦',
        'tr-TR': '🇹🇷', 'fr-FR': '🇫🇷', 'de-DE': '🇩🇪',
        'es-ES': '🇪🇸', 'ru-RU': '🇷🇺', 'zh-CN': '🇨🇳', 'ja-JP': '🇯🇵'
    };
    return flags[lang] || '🌐';
}

// ===== تابع کمکی کپی =====
function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        if (status) { status.textContent = t('copied'); status.style.color = 'green'; }
    } catch (e) {
        if (status) status.textContent = t('copyFailed');
    }
    document.body.removeChild(textarea);
}

loadHistory();
