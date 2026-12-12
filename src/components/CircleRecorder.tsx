import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { XIcon, SendIcon } from './Icons';

export default function CircleRecorder({ onClose, onSend }: { onClose: () => void, onSend: (file: File) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [timer, setTimer] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);

  // ✅ Включаем камеру при открытии (фронтальную)
  useEffect(() => {
    let currentStream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        currentStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 480, height: 480 },
          audio: true
        });
        setStream(currentStream);
        if (videoRef.current) {
          videoRef.current.srcObject = currentStream;
          videoRef.current.play();
        }
      } catch (err) {
        alert('Нет доступа к камере! Разрешите доступ в настройках.');
        onClose();
      }
    };
    startCamera();

    return () => {
      if (currentStream) currentStream.getTracks().forEach(t => t.stop());
    };
  }, [onClose]);

  // Таймер записи (макс 15 секунд)
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev >= 15) {
            stopRecording();
            return 15;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = () => {
    if (!stream) return;
    chunks.current = [];
    const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' }); // Или video/mp4 для iOS
    mediaRecorderRef.current = mediaRecorder;
    
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.current.push(e.data);
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks.current, { type: 'video/webm' });
      setRecordedBlob(blob);
    };

    mediaRecorder.start();
    setIsRecording(true);
    setTimer(0);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSend = () => {
    if (recordedBlob) {
      const file = new File([recordedBlob], `circle_${Date.now()}.webm`, { type: 'video/webm' });
      onSend(file);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[999999] bg-black/90 flex flex-col items-center justify-center backdrop-blur-md">
      
      {/* Кнопка закрытия */}
      <button onClick={onClose} className="absolute top-8 left-8 p-3 bg-white/10 rounded-full text-white z-50">
        <XIcon size={24} />
      </button>

      {/* Таймер */}
      {isRecording && (
        <div className="absolute top-10 text-red-500 font-bold text-xl animate-pulse flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full" />
          00:{timer.toString().padStart(2, '0')} / 00:15
        </div>
      )}

      {/* Видео-круг */}
      <div className="relative w-72 h-72 md:w-96 md:h-96 rounded-full overflow-hidden border-4 border-white/20 shadow-[0_0_50px_rgba(59,130,246,0.3)] bg-gray-900 flex items-center justify-center">
        {!recordedBlob ? (
          <video 
            ref={videoRef} 
            className="w-full h-full object-cover" 
            muted 
            playsInline
          />
        ) : (
          <video 
            src={URL.createObjectURL(recordedBlob)} 
            className="w-full h-full object-cover" 
            autoPlay 
            loop 
            playsInline 
          />
        )}
      </div>

      {/* Кнопки управления */}
      <div className="absolute bottom-12 flex items-center gap-8">
        {!recordedBlob ? (
          <button 
            onClick={isRecording ? stopRecording : startRecording}
            className={`w-20 h-20 rounded-full flex items-center justify-center border-4 border-white transition-all ${isRecording ? 'bg-red-500 scale-90' : 'bg-transparent hover:bg-white/10'}`}
          >
            {isRecording ? <div className="w-8 h-8 bg-white rounded-md" /> : <div className="w-16 h-16 bg-red-500 rounded-full" />}
          </button>
        ) : (
          <>
            <button onClick={() => setRecordedBlob(null)} className="px-6 py-3 rounded-full bg-white/10 text-white font-bold">
              Переснять
            </button>
            <button onClick={handleSend} className="p-5 rounded-full bg-blue-500 text-white shadow-lg shadow-blue-500/30">
              <SendIcon size={28} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
