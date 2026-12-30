// دریافت عناصر با بررسی وجود
const micButton = document.getElementById('micButton');
const copyBtn = document.getElementById('copyBtn');
const shareBtn = document.getElementById('shareBtn');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const textArea = document.getElementById('transcribedText');
const status = document.getElementById('status');
const historySection = document.getElementById('historySection');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// نمایش خطا در صورت نبود عناصر
if (!shareBtn || !saveBtn) {
    alert('خطا: دکمه‌های اشتراک یا ذخیره در index.html وجود ندارند. لطفاً index.html را به‌روز کنید.');
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isRecording = false;
let finalText = '';

loadHistory();

if (!SpeechRecognition) {
    status.textContent = '❌ مرورگر شما پشتیبانی نمی‌کند. از Chrome اندروید استفاده کنید.';
    status.style.color = 'red';
    if (micButton) micButton.disabled = true;
} else {
    setupRecognition();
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

// ===== دکمه میکروفون =====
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
            status.textContent = '🎤 در حال گوش دادن...';
            status.style.color = '#666';
        } catch (e) {
            status.textContent = '❌ خطا: ' + e.message;
        }
    }
});

// ===== دکمه کپی =====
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

// ===== دکمه اشتراک (نسخه اصلاح‌شده) =====
if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
        const text = textArea.textContent;
        if (!text || text.includes('اینجا ظاهر می‌شود')) {
            status.textContent = '⚠️ متنی برای اشتراک نیست.';
            status.style.color = 'orange';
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
                // fallback: کپی کردن
                await navigator.clipboard.writeText(text);
                status.textContent = '📋 اشتراک پشتیبانی نمی‌شود، متن کپی شد.';
                status.style.color = 'orange';
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                status.textContent = '❌ خطا: ' + err.message;
                status.style.color = 'red';
                console.error('Share error:', err);
            }
        }
    });
}

// ===== دکمه ذخیره (نسخه اصلاح‌شده) =====
if (saveBtn) {
    saveBtn.addEventListener('click', () => {
        const text = textArea.textContent;
        if (!text || text.includes('اینجا ظاهر می‌شود')) {
            status.textContent = '⚠️ متنی برای ذخیره نیست.';
            status.style.color = 'orange';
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
            status.style.color = 'red';
            console.error('Save error:', e);
        }
    });
}

// ===== دکمه پاک کردن =====
if (clearBtn) {
    clearBtn.addEventListener('click', () => {
        textArea.textContent = 'متن اینجا ظاهر می‌شود...';
        finalText = '';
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

// ===== بارگذاری تاریخچه =====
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
