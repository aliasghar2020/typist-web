const micButton = document.getElementById('micButton');
const copyBtn = document.getElementById('copyBtn');
const shareBtn = document.getElementById('shareBtn');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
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

// بررسی وضعیت اینترنت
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

// گوش دادن به تغییرات اینترنت
window.addEventListener('online', () => {
    updateConnectionStatus();
    status.textContent = '🌐 اینترنت وصل شد!';
    status.style.color = 'green';
});

window.addEventListener('offline', () => {
    updateConnectionStatus();
    status.textContent = '📴 اینترنت قطع شد. حالت آفلاین فعال است.';
    status.style.color = 'orange';
});

// بررسی اولیه
updateConnectionStatus();

// بارگذاری تاریخچه
loadHistory();

if (!SpeechRecognition) {
    status.textContent = '❌ مرورگر شما پشتیبانی نمی‌کند. از Chrome استفاده کنید.';
    status.style.color = 'red';
    micButton.disabled = true;
} else {
    setupRecognition();
}

function setupRecognition() {
    recognition = new SpeechRecognition();
    recognition.lang = 'fa-IR';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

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
        } else if (event.error === 'no-speech') {
            status.textContent = 'صدایی شنیده نشد.';
        } else if (event.error === 'network') {
            if (isOnline) {
                status.textContent = '⚠️ خطای شبکه. بررسی اتصال اینترنت.';
            } else {
                status.textContent = '📴 آفلاین: بسته زبان فارسی را در Chrome دانلود کنید.';
            }
        }
    };

    recognition.onend = () => {
        if (isRecording) {
            try { recognition.start(); } catch (e) {}
        }
    };

    micButton.disabled = false;
    status.textContent = '✅ آماده!';
    status.style.color = 'green';
}

// دکمه میکروفون
micButton.addEventListener('click', () => {
    if (isRecording) {
        isRecording = false;
        try { recognition.stop(); } catch (e) {}
        micButton.textContent = '🎤 شروع ضبط';
        micButton.classList.remove('recording');
        status.textContent = '✅ ضبط متوقف شد.';
        status.style.color = 'green';
    } else {
        finalText = '';
        textArea.textContent = '';
        try {
            recognition.start();
            isRecording = true;
            micButton.textContent = '⏹️ توقف';
            micButton.classList.add('recording');
            
            if (isOnline) {
                status.textContent = '🌐 آنلاین: در حال گوش دادن...';
            } else {
                status.textContent = '📴 آفلاین: در حال گوش دادن...';
            }
            status.style.color = '#666';
        } catch (e) {
            status.textContent = '❌ خطا: ' + e.message;
        }
    }
});

// دکمه کپی
if (copyBtn) {
    copyBtn.addEventListener('click', () => {
        const text = textArea.textContent;
        if (!text || text.includes('اینجا ظاهر می‌شود')) {
            status.textContent = '⚠️ متنی برای کپی نیست.';
            return;
        }
        navigator.clipboard.writeText(text).then(() => {
            status.textContent = '📋 کپی شد!';
            status.style.color = 'green';
        }).catch(() => {
            status.textContent = '❌ خطا در کپی.';
        });
    });
}

// دکمه اشتراک
if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
        const text = textArea.textContent;
        if (!text || text.includes('اینجا ظاهر می‌شود')) {
            status.textContent = '⚠️ متنی برای اشتراک نیست.';
            return;
        }
        
        try {
            if (navigator.share) {
                await navigator.share({
                    title: 'تایپیست',
                    text: text
                });
                status.textContent = '📤 به اشتراک گذاشته شد!';
                status.style.color = 'green';
            } else {
                await navigator.clipboard.writeText(text);
                status.textContent = '📋 اشتراک پشتیبانی نمی‌شود، متن کپی شد.';
                status.style.color = 'orange';
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                status.textContent = '❌ خطا: ' + err.message;
            }
        }
    });
}

// دکمه ذخیره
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
            
            history.unshift({
                text: text,
                date: dateStr,
                id: Date.now()
            });
            
            if (history.length > 50) history.pop();
            
            localStorage.setItem('typistHistory', JSON.stringify(history));
            loadHistory();
            status.textContent = '💾 ذخیره شد!';
            status.style.color = 'green';
        } catch (e) {
            status.textContent = '❌ خطا در ذخیره: ' + e.message;
        }
    });
}

// دکمه پاک کردن
if (clearBtn) {
    clearBtn.addEventListener('click', () => {
        textArea.textContent = 'متن اینجا ظاهر می‌شود...';
        finalText = '';
        status.textContent = '✅ پاک شد.';
        status.style.color = 'green';
    });
}

// دکمه حذف تاریخچه
if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        if (window.confirm('همه تاریخچه حذف شود؟')) {
            localStorage.removeItem('typistHistory');
            loadHistory();
            status.textContent = '🗑️ تاریخچه پاک شد.';
        }
    });
}

// بارگذاری تاریخچه
function loadHistory() {
    if (!historySection || !historyList) return;
    
    let history = [];
    try {
        history = JSON.parse(localStorage.getItem('typistHistory') || '[]');
    } catch (e) {
        history = [];
    }
    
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
