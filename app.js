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
const textArea = document.getElementById('transcribedText');
const status = document.getElementById('status');
const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const connectionStatus = document.getElementById('connectionStatus');
const statusIcon = document.getElementById('statusIcon');
const statusText = document.getElementById('statusText');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isRecording = false;
let finalText = '';
let isOnline = navigator.onLine;

// ===== وضعیت اینترنت =====
function updateConnectionStatus() {
    isOnline = navigator.onLine;
    if (isOnline) {
        connectionStatus.className = 'status-bar online';
        statusIcon.textContent = '🌐';
        statusText.textContent = 'آنلاین - استفاده از سرور (دقت بالا)';
    } else {
        connectionStatus.className = 'status-bar offline';
        statusIcon.textContent = '📴';
        statusText.textContent = 'آفلاین - استفاده از مدل محلی';
    }
}
window.addEventListener('online', updateConnectionStatus);
window.addEventListener('offline', updateConnectionStatus);
updateConnectionStatus();

// ===== Speech Recognition =====
if (SpeechRecognition) {
    setupRecognition();
    status.textContent = '✅ آماده! دکمه میکروفون را بزنید.';
    status.style.color = 'green';
} else {
    status.textContent = '⚠️ مرورگر شما پشتیبانی نمی‌کند. از Chrome استفاده کنید.';
    status.style.color = 'orange';
    if (micButton) micButton.disabled = true;
}

function setupRecognition() {
    recognition = new SpeechRecognition();
    recognition.lang = 'fa-IR';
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
            status.textContent = '❌ دسترسی به میکروفون رد شد.';
            stopRecording();
        } else if (event.error === 'network') {
            status.textContent = isOnline ? '⚠️ خطای شبکه.' : '📴 آفلاین: بسته فارسی را دانلود کنید.';
        }
    };

    recognition.onend = () => {
        if (isRecording) {
            try { recognition.start(); } catch (e) {}
        }
    };
}

// ===== دکمه میکروفون =====
if (micButton) {
    micButton.addEventListener('click', () => {
        if (!recognition) return;
        if (isRecording) {
            stopRecording();
        } else {
            finalText = '';
            textArea.textContent = '';
            try {
                recognition.start();
                isRecording = true;
                micButton.textContent = '⏹️ توقف';
                micButton.classList.add('recording');
                status.textContent = isOnline ? '🌐 در حال گوش دادن...' : '📴 در حال گوش دادن (آفلاین)...';
                status.style.color = '#666';
            } catch (e) {
                status.textContent = '❌ خطا: ' + e.message;
            }
        }
    });
}

function stopRecording() {
    isRecording = false;
    try { recognition.stop(); } catch (e) {}
    micButton.textContent = '🎤 شروع ضبط';
    micButton.classList.remove('recording');
    status.textContent = '✅ ضبط متوقف شد.';
    status.style.color = 'green';
}

// ===== دکمه کپی =====
if (copyBtn) {
    copyBtn.addEventListener('click', () => {
        const text = textArea.textContent;
        if (!text || text.includes('اینجا ظاهر می‌شود')) {
            status.textContent = '⚠️ متنی برای کپی نیست.';
            return;
        }
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                status.textContent = '📋 کپی شد!';
                status.style.color = 'green';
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
        if (!text || text.includes('اینجا ظاهر می‌شود')) {
            status.textContent = '⚠️ متنی برای اشتراک نیست.';
            return;
        }
        if (navigator.share) {
            try {
                await navigator.share({ title: 'تایپیست', text: text });
                status.textContent = '📤 به اشتراک گذاشته شد!';
                status.style.color = 'green';
            } catch (err) {
                if (err.name !== 'AbortError') {
                    status.textContent = '❌ خطا: ' + err.message;
                }
            }
        } else {
            const url = 'https://wa.me/?text=' + encodeURIComponent(text);
            window.open(url, '_blank');
            status.textContent = '📤 واتساپ باز شد!';
            status.style.color = 'green';
        }
    });
}

// ===== دکمه ذخیره =====
if (saveBtn) {
    saveBtn.addEventListener('click', () => {
        const text = textArea.textContent;
        if (!text || text.includes('اینجا ظاهر می‌شود')) {
            status.textContent = '⚠️ متنی برای ذخیره نیست.';
            return;
        }
        try {
            const history = JSON.parse(localStorage.getItem('typistHistory') || '[]');
            const now = new Date();
            const dateStr = now.toLocaleDateString('fa-IR') + ' ' + 
                           now.toLocaleTimeString('fa-IR', {hour: '2-digit', minute: '2-digit'});
            history.unshift({ text: text, date: dateStr, id: Date.now() });
            if (history.length > 50) history.pop();
            localStorage.setItem('typistHistory', JSON.stringify(history));
            loadHistory();
            status.textContent = '💾 ذخیره شد!';
            status.style.color = 'green';
        } catch (e) {
            status.textContent = '❌ خطا در ذخیره.';
        }
    });
}

// ===== دکمه پاک کردن =====
if (clearBtn) {
    clearBtn.addEventListener('click', () => {
        textArea.textContent = 'متن اینجا ظاهر می‌شود...';
        finalText = '';
        translationSection.style.display = 'none';
        translatedText.textContent = '';
        status.textContent = '✅ پاک شد.';
        status.style.color = 'green';
    });
}

// ===== دکمه حذف تاریخچه =====
if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        if (window.confirm('همه تاریخچه حذف شود؟')) {
            localStorage.removeItem('typistHistory');
            loadHistory();
            status.textContent = '🗑️ تاریخچه پاک شد.';
        }
    });
}

// ===== دکمه ترجمه =====
if (translateBtn) {
    translateBtn.addEventListener('click', async () => {
        const text = textArea.textContent;
        if (!text || text.includes('اینجا ظاهر می‌شود')) {
            status.textContent = '⚠️ متنی برای ترجمه نیست.';
            status.style.color = 'orange';
            return;
        }
        
        if (!isOnline) {
            status.textContent = '📴 ترجمه به اینترنت نیاز دارد.';
            status.style.color = 'orange';
            return;
        }
        
        translateBtn.disabled = true;
        translateBtn.textContent = '⏳ در حال ترجمه...';
        status.textContent = '🌐 در حال ترجمه...';
        status.style.color = 'blue';
        
        try {
            const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=fa|en`);
            const data = await response.json();
            
            if (data.responseStatus === 200) {
                const translated = data.responseData.translatedText;
                translatedText.textContent = translated;
                translationSection.style.display = 'block';
                status.textContent = '✅ ترجمه انجام شد!';
                status.style.color = 'green';
            } else {
                throw new Error('ترجمه ناموفق بود');
            }
        } catch (error) {
            status.textContent = '❌ خطا در ترجمه: ' + error.message;
            status.style.color = 'red';
        } finally {
            translateBtn.disabled = false;
            translateBtn.textContent = '🌐 ترجمه به انگلیسی';
        }
    });
}

// ===== دکمه کپی ترجمه =====
if (copyTranslationBtn) {
    copyTranslationBtn.addEventListener('click', () => {
        const text = translatedText.textContent;
        if (!text) {
            status.textContent = '⚠️ متنی برای کپی نیست.';
            return;
        }
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                status.textContent = '📋 ترجمه کپی شد!';
                status.style.color = 'green';
            }).catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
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
        div.innerHTML = `
            <div class="history-text">${item.text}</div>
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
                textArea.textContent = item.text;
                finalText = item.text + ' ';
                status.textContent = '📥 بارگذاری شد!';
                status.style.color = 'green';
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
        status.textContent = '📋 کپی شد!';
        status.style.color = 'green';
    } catch (e) {
        status.textContent = '❌ کپی ناموفق بود.';
    }
    document.body.removeChild(textarea);
}

loadHistory();
