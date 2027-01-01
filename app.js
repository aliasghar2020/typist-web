// ===== نمایش خطاها روی صفحه (برای عیب‌یابی) =====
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
let currentMode = localStorage.getItem('typistMode') || 'fa-to-en';

// TTS
const synth = window.speechSynthesis;
let isSpeaking = false;
let currentAudio = null;
let stopRequested = false;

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
        speakBtn: '🔊 خواندن متن',
        speaking: '🔊 در حال خواندن...',
        stopSpeak: '⏹️ توقف',
        noTextSpeak: '⚠️ متنی برای خواندن نیست.',
        ttsError: '❌ خطا در خواندن متن.',
        ttsFallback: '🔊 استفاده از موتور محلی...',
        ttsPersian: '🔊 در حال خواندن فارسی...'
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
        speakBtn: '🔊 Read Text',
        speaking: '🔊 Speaking...',
        stopSpeak: '⏹️ Stop',
        noTextSpeak: '⚠️ No text to read.',
        ttsError: '❌ TTS error.',
        ttsFallback: '🔊 Using local engine...',
        ttsPersian: '🔊 Reading Persian...'
    }
};

// ===== توابع کمکی =====
function t(key) {
    return ui[currentMode][key] || ui['fa-to-en'][key];
}

function updateUI() {
    localStorage.setItem('typistMode', currentMode);
    
    if (appTitle) appTitle.textContent = t('title');
    if (langIcon) langIcon.textContent = t('langIcon');
    if (langText) langText.textContent = t('langText');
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
    
    if (currentMode === 'en-to-fa') {
        document.documentElement.dir = 'ltr';
        document.documentElement.lang = 'en';
        if (textArea) { textArea.style.direction = 'ltr'; textArea.style.textAlign = 'left'; }
    } else {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'fa';
        if (textArea) { textArea.style.direction = 'rtl'; textArea.style.textAlign = 'right'; }
    }
    
    updateConnectionStatus();
    
    if (!isRecording && !isSpeaking && status) {
        status.textContent = t('ready');
        status.style.color = 'green';
    }
}

function updateConnectionStatus() {
    isOnline = navigator.onLine;
    if (connectionStatus) {
        if (isOnline) {
            connectionStatus.className = 'status-bar online';
            if (statusIcon) statusIcon.textContent = '🌐';
            if (statusText) statusText.textContent = t('onlineStatus');
        } else {
            connectionStatus.className = 'status-bar offline';
            if (statusIcon) statusIcon.textContent = '📴';
            if (statusText) statusText.textContent = t('offlineStatus');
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
    recognition.lang = currentMode === 'fa-to-en' ? 'fa-IR' : 'en-US';
}

// ===== دکمه تغییر زبان =====
if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
        currentMode = currentMode === 'fa-to-en' ? 'en-to-fa' : 'fa-to-en';
        if (isRecording) stopRecording();
        if (isSpeaking) stopSpeaking();
        if (textArea) textArea.textContent = t('placeholder');
        finalText = '';
        if (translationSection) translationSection.style.display = 'none';
        if (translatedText) translatedText.textContent = '';
        setRecognitionLang();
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
            const loc = currentMode === 'fa-to-en' ? 'fa-IR' : 'en-US';
            const dateStr = now.toLocaleDateString(loc) + ' ' + now.toLocaleTimeString(loc, {hour: '2-digit', minute: '2-digit'});
            history.unshift({ text: text, date: dateStr, id: Date.now(), mode: currentMode });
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
        if (window.confirm(currentMode === 'fa-to-en' ? 'همه تاریخچه حذف شود؟' : 'Clear all history?')) {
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
            const langPair = currentMode === 'fa-to-en' ? 'fa|en' : 'en|fa';
            const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`);
            const data = await response.json();
            if (data.responseStatus === 200) {
                if (translatedText) translatedText.textContent = data.responseData.translatedText;
                if (translatedText) {
                    if (currentMode === 'fa-to-en') {
                        translatedText.style.direction = 'ltr';
                        translatedText.style.textAlign = 'left';
                    } else {
                        translatedText.style.direction = 'rtl';
                        translatedText.style.textAlign = 'right';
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

// ===== دکمه خواندن متن (TTS) =====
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
        
        // تشخیص زبان متن
        const hasPersian = /[\u0600-\u06FF]/.test(text);
        const hasLatin = /[a-zA-Z]/.test(text);
        let lang = currentMode === 'fa-to-en' ? 'fa-IR' : 'en-US';
        
        if (hasPersian && !hasLatin) lang = 'fa-IR';
        else if (hasLatin && !hasPersian) lang = 'en-US';
        
        // شروع پخش
        isSpeaking = true;
        stopRequested = false;
        if (speakBtn) {
            speakBtn.textContent = t('stopSpeak');
            speakBtn.classList.add('playing');
        }
        if (status) {
            status.textContent = t('speaking');
            status.style.color = '#667eea';
        }
        
        // فارسی + آنلاین → StreamElements TTS
        if (lang === 'fa-IR' && isOnline) {
            speakPersianStreamElements(text);
        } 
        // انگلیسی + آنلاین → StreamElements TTS
        else if (lang === 'en-US' && isOnline) {
            speakEnglishStreamElements(text);
        }
        // آفلاین → Web Speech API
        else {
            speakWithWebAPI(text, lang);
        }
    });
}

// ===== خواندن فارسی با StreamElements =====
function speakPersianStreamElements(text) {
    const chunks = text.match(/.{1,200}/g) || [text];
    let currentChunk = 0;
    
    function playChunk() {
        if (stopRequested || currentChunk >= chunks.length) {
            isSpeaking = false;
            if (speakBtn) {
                speakBtn.textContent = t('speakBtn');
                speakBtn.classList.remove('playing');
            }
            if (!isRecording && status) {
                status.textContent = t('ready');
                status.style.color = 'green';
            }
            return;
        }
        
        const chunk = chunks[currentChunk];
        // صدای فارسی مرد: FarhadNeural
        const url = `https://api.streamelements.com/kappa/v2/speech?voice=FarhadNeural&text=${encodeURIComponent(chunk)}`;
        
        fetch(url)
            .then(response => {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.blob();
            })
            .then(blob => {
                if (stopRequested) return;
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
                    // Fallback به Web Speech API
                    if (status) status.textContent = t('ttsFallback');
                    speakWithWebAPI(chunk, 'fa-IR');
                    currentChunk++;
                };
                currentAudio.play().catch(() => {
                    if (status) status.textContent = t('ttsFallback');
                    speakWithWebAPI(chunk, 'fa-IR');
                    currentChunk++;
                });
            })
            .catch(() => {
                // Fallback به Web Speech API
                if (status) status.textContent = t('ttsFallback');
                speakWithWebAPI(chunk, 'fa-IR');
                currentChunk++;
            });
    }
    
    playChunk();
}

// ===== خواندن انگلیسی با StreamElements =====
function speakEnglishStreamElements(text) {
    const chunks = text.match(/.{1,200}/g) || [text];
    let currentChunk = 0;
    
    function playChunk() {
        if (stopRequested || currentChunk >= chunks.length) {
            isSpeaking = false;
            if (speakBtn) {
                speakBtn.textContent = t('speakBtn');
                speakBtn.classList.remove('playing');
            }
            if (!isRecording && status) {
                status.textContent = t('ready');
                status.style.color = 'green';
            }
            return;
        }
        
        const chunk = chunks[currentChunk];
        // صدای انگلیسی زن: BrianNeural
        const url = `https://api.streamelements.com/kappa/v2/speech?voice=BrianNeural&text=${encodeURIComponent(chunk)}`;
        
        fetch(url)
            .then(response => {
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.blob();
            })
            .then(blob => {
                if (stopRequested) return;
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
                    speakWithWebAPI(chunk, 'en-US');
                    currentChunk++;
                };
                currentAudio.play().catch(() => {
                    speakWithWebAPI(chunk, 'en-US');
                    currentChunk++;
                });
            })
            .catch(() => {
                speakWithWebAPI(chunk, 'en-US');
                currentChunk++;
            });
    }
    
    playChunk();
}

// ===== تابع خواندن با Web Speech API (Fallback) =====
function speakWithWebAPI(text, lang) {
    if (!synth) {
        if (status) {
            status.textContent = '❌ مرورگر شما از TTS پشتیبانی نمی‌کند.';
            status.style.color = 'red';
        }
        isSpeaking = false;
        if (speakBtn) {
            speakBtn.textContent = t('speakBtn');
            speakBtn.classList.remove('playing');
        }
        return;
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    // پیدا کردن voice مناسب
    const voices = synth.getVoices();
    let selectedVoice = null;
    
    if (lang === 'fa-IR') {
        selectedVoice = voices.find(v => v.lang === 'fa-IR' || v.lang === 'fa');
        if (!selectedVoice) selectedVoice = voices.find(v => v.lang.startsWith('ar'));
    } else if (lang === 'en-US') {
        selectedVoice = voices.find(v => v.lang.startsWith('en'));
    }
    
    if (selectedVoice) utterance.voice = selectedVoice;

    utterance.onstart = () => {
        isSpeaking = true;
        if (speakBtn) {
            speakBtn.textContent = t('stopSpeak');
            speakBtn.classList.add('playing');
        }
        if (status) {
            status.textContent = t('speaking');
            status.style.color = '#667eea';
        }
    };
    utterance.onend = () => {
        isSpeaking = false;
        if (speakBtn) {
            speakBtn.textContent = t('speakBtn');
            speakBtn.classList.remove('playing');
        }
        if (!isRecording && status) {
            status.textContent = t('ready');
            status.style.color = 'green';
        }
    };
    utterance.onerror = (event) => {
        console.error('TTS Error:', event);
        isSpeaking = false;
        if (speakBtn) {
            speakBtn.textContent = t('speakBtn');
            speakBtn.classList.remove('playing');
        }
        if (status) {
            status.textContent = '❌ خطا: ' + event.error;
            status.style.color = 'red';
        }
    };
    
    synth.cancel();
    synth.speak(utterance);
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
        const badge = item.mode === 'fa-to-en' ? '🇮🇷→🇬🇧' : '🇬🇧→🇮🇷';
        div.innerHTML = `
            <div class="history-text">${badge} ${item.text}</div>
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
                if (item.mode && item.mode !== currentMode) {
                    currentMode = item.mode;
                    setRecognitionLang();
                }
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
