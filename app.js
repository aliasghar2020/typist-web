let recognizer = null;
let audioContext = null;
let isRecording = false;
let stream = null;

const micButton = document.getElementById('micButton');
const textArea = document.getElementById('transcribedText');
const status = document.getElementById('status');

// لینک مستقیم فایل encoder از HuggingFace
const ENCODER_URL = 'https://huggingface.co/ramin-mahmoodi/persian-zipformer-asr/resolve/main/encoder.int8.onnx';

// بارگذاری مدل
async function loadModel() {
    try {
        status.textContent = '⏳ در حال بارگذاری مدل...';
        
        // دانلود encoder از HuggingFace
        status.textContent = '📥 دانلود encoder (114 مگابایت)... این کار فقط یک بار انجام می‌شود.';
        const encoderResponse = await fetch(ENCODER_URL);
        const encoderBlob = await encoderResponse.blob();
        const encoderURL = URL.createObjectURL(encoderBlob);
        
        // پیکربندی مدل
        const config = {
            featConfig: {
                sampleRate: 16000,
                featureDim: 80,
            },
            modelConfig: {
                transducer: {
                    encoder: encoderURL, // لینک موقت برای فایل دانلود شده
                    decoder: "decoder.int8.onnx",
                    joiner: "joiner.int8.onnx",
                },
                tokens: "tokens.txt",
                numThreads: 2,
                provider: "wasm",
                modelType: "zipformer",
            },
            decodingMethod: "greedy_search",
            maxActivePaths: 4,
            enableEndpoint: true,
            rule1MinTrailingSilence: 2.4,
            rule2MinTrailingSilence: 1.2,
        };

        recognizer = new sherpa_onnx.OnlineRecognizer(config);
        status.textContent = '✅ مدل آماده است! دکمه میکروفون را بزنید.';
        status.style.color = 'green';
        micButton.disabled = false;
        
    } catch (error) {
        status.textContent = '❌ خطا در بارگذاری مدل: ' + error.message;
        status.style.color = 'red';
        console.error(error);
    }
}

// شروع ضبط صدا
async function startRecording() {
    try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
            audio: { 
                sampleRate: 16000,
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true
            } 
        });
        
        audioContext = new AudioContext({ sampleRate: 16000 });
        const source = audioContext.createMediaStreamSource(mediaStream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        
        stream = recognizer.createStream();
        
        processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const float32Array = new Float32Array(inputData);
            
            stream.acceptWaveform(float32Array, 16000);
            
            while (recognizer.isReady(stream)) {
                recognizer.decode(stream);
            }
            
            const result = recognizer.getResult(stream);
            if (result.text) {
                textArea.textContent = result.text;
            }
            
            if (recognizer.isEndpoint(stream)) {
                recognizer.reset(stream);
            }
        };
        
        source.connect(processor);
        processor.connect(audioContext.destination);
        
        isRecording = true;
        micButton.textContent = '⏹️ توقف';
        micButton.classList.add('recording');
        status.textContent = '🎤 در حال گوش دادن... (صحبت کنید)';
        status.style.color = '#666';
        
    } catch (error) {
        status.textContent = '❌ دسترسی به میکروفون رد شد.';
        console.error(error);
    }
}

// توقف ضبط
function stopRecording() {
    if (audioContext) {
        audioContext.close();
        audioContext = null;
    }
    if (stream) {
        stream = null;
    }
    isRecording = false;
    micButton.textContent = '🎤 شروع ضبط';
    micButton.classList.remove('recording');
    status.textContent = '✅ ضبط متوقف شد.';
}

// رویداد کلیک دکمه
micButton.addEventListener('click', () => {
    if (isRecording) {
        stopRecording();
    } else {
        startRecording();
    }
});

// شروع
micButton.disabled = true;
loadModel();
