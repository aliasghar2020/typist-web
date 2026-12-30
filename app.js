let recognizer = null;
let audioContext = null;
let isRecording = false;
let transcribedText = '';

const micButton = document.getElementById('micButton');
const textArea = document.getElementById('transcribedText');
const status = document.getElementById('status');

// بارگذاری مدل
async function loadModel() {
    try {
        status.textContent = 'در حال بارگذاری مدل...';
        
        // بارگذاری Sherpa-ONNX
        const sherpa = await SherpaONNX.create({
            encoder: 'models/encoder.onnx',
            decoder: 'models/decoder.onnx',
            joiner: 'models/joiner.onnx',
            tokens: 'models/tokens.txt',
            numThreads: 2,
            sampleRate: 16000,
            featureDim: 80,
            modelType: 'zipformer2'
        });
        
        recognizer = sherpa.createOnlineRecognizer();
        status.textContent = 'مدل آماده است!';
        micButton.disabled = false;
    } catch (error) {
        status.textContent = 'خطا در بارگذاری مدل: ' + error.message;
        console.error(error);
    }
}

// شروع ضبط
async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: { 
                sampleRate: 16000,
                channelCount: 1,
                echoCancellation: true 
            } 
        });
        
        audioContext = new AudioContext({ sampleRate: 16000 });
        const source = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        
        const streamObj = recognizer.createStream();
        
        processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const float32Array = new Float32Array(inputData);
            streamObj.acceptWaveform(float32Array, 16000);
            
            while (recognizer.isReady(streamObj)) {
                recognizer.decode(streamObj);
            }
            
            const text = recognizer.getResult(streamObj).text;
            if (text) {
                transcribedText = text;
                textArea.textContent = transcribedText;
            }
            
            if (recognizer.isEndpoint(streamObj)) {
                recognizer.reset(streamObj);
            }
        };
        
        source.connect(processor);
        processor.connect(audioContext.destination);
        
        isRecording = true;
        micButton.textContent = '⏹️ توقف ضبط';
        micButton.classList.add('recording');
        status.textContent = 'در حال گوش دادن...';
    } catch (error) {
        status.textContent = 'خطا در دسترسی به میکروفون: ' + error.message;
    }
}

// توقف ضبط
function stopRecording() {
    if (audioContext) {
        audioContext.close();
        audioContext = null;
    }
    isRecording = false;
    micButton.textContent = '🎤 شروع ضبط';
    micButton.classList.remove('recording');
    status.textContent = 'ضبط متوقف شد';
}

// رویداد دکمه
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
