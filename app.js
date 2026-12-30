const micButton = document.getElementById('micButton');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');
const textArea = document.getElementById('transcribedText');
const status = document.getElementById('status');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let isRecording = false;
let finalText = '';

if (!SpeechRecognition) {
    status.textContent = '❌ مرورگر شما پشتیبانی نمی‌کند. از Chrome اندروید استفاده کنید.';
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
            status.style.color = 'red';
            stopRecording();
        } else if (event.error === 'no-speech') {
            status.textContent = 'صدایی شنیده نشد.';
        } else if (event.error === 'network') {
            status.textContent = '⚠️ اتصال اینترنت قطع شد. برای حالت آفلاین، بسته فارسی را در Chrome دانلود کنید.';
            status.style.color = 'orange';
        }
    };

    recognition.onend = () => {
        if (isRecording) {
            try { recognition.start(); } catch (e) {}
        }
    };

    micButton.disabled = false;
    status.textContent = '✅ آماده! دکمه را بزنید و صحبت کنید.';
    status.style.color = 'green';
}

function startRecording() {
    finalText = '';
    textArea.textContent = '';
    try {
        recognition.start();
        isRecording = true;
        micButton.textContent = '⏹️ توقف';
        micButton.classList.add('recording');
        status.textContent = '🎤 در حال گوش دادن... صحبت کنید';
        status.style.color = '#666';
    } catch (e) {
        console.error(e);
    }
}

function stopRecording() {
    isRecording = false;
    try { recognition.stop(); } catch (e) {}
    micButton.textContent = '🎤 شروع ضبط';
    micButton.classList.remove('recording');
    status.textContent = '✅ ضبط متوقف شد.';
}
status.style.color = 'green';
micButton.addEventListener('click', () => {
    if (isRecording) stopRecording();
    else startRecording();
});

copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(textArea.textContent).then(() => {
        status.textContent = '📋 متن کپی شد!';
    });
});

clearBtn.addEventListener('click', () => {
    textArea.textContent = 'متن اینجا ظاهر می‌شود...';
    finalText = '';
});
