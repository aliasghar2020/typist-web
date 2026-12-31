// ===== تابع خواندن فارسی با چندین سرویس =====
function speakPersianWithFallback(text) {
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
        
        // سرویس ۱: Google Translate TTS
        const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=fa&client=tw-ob&q=${encodeURIComponent(chunk)}`;
        
        // سرویس ۲: VoiceRSS (رایگان)
        const voiceRssUrl = `https://api.voicerss.org/?key=YOUR_API_KEY&hl=fa-ir&src=${encodeURIComponent(chunk)}&c=MP3&f=44khz_16bit_stereo`;
        
        // سرویس ۳: TTSMP3
        const ttsmp3Url = `https://ttsmp3.com/makemp3_new.php?msg=${encodeURIComponent(chunk)}&lang=Arabic&speed=normal&voice=Google%20Wavenet%20-%20D`;
        
        // تلاش با سرویس‌های مختلف
        tryTTS(googleUrl, chunk, () => {
            // اگر Google کار نکرد، Web Speech API
            if (status) status.textContent = t('ttsFallback');
            speakWithWebAPI(chunk, 'fa-IR');
            currentChunk++;
        });
    }
    
    function tryTTS(url, chunk, fallback) {
        fetch(url)
            .then(response => {
                if (!response.ok) throw new Error('HTTP error');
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
                    fallback();
                };
                currentAudio.play().catch(() => {
                    fallback();
                });
            })
            .catch(() => {
                fallback();
            });
    }
    
    playChunk();
}
