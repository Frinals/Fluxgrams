import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { XIcon, ImageIcon, SendIcon } from '@/components/Icons';

export default function MediaPicker({ onClose, onSend }: { onClose: () => void, onSend: (file: File, caption: string, type: 'image' | 'video') => void }) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSend = () => {
    if (selectedFile) {
      const type = selectedFile.type.startsWith('video') ? 'video' : 'image';
      onSend(selectedFile, caption, type);
    }
  };

  return (
    <div className="fixed inset-0 z-[999999] bg-black/90 flex flex-col p-4 backdrop-blur-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-white font-bold text-xl">{selectedFile ? 'Добавить подпись' : 'Выбрать фото или видео'}</h2>
        <button onClick={onClose} className="p-2 bg-white/10 rounded-full text-white"><XIcon size={24} /></button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative rounded-2xl overflow-hidden bg-[#111]">
        {previewUrl ? (
          <div className="w-full h-full flex flex-col items-center justify-center relative">
            {selectedFile?.type.startsWith('video') ? (
              <video src={previewUrl} controls className="max-w-full max-h-[60vh] object-contain" />
            ) : (
              <img src={previewUrl} className="max-w-full max-h-[60vh] object-contain" />
            )}
            <button 
              onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
              className="absolute top-4 right-4 bg-black/60 text-white px-4 py-2 rounded-full text-sm"
            >
              Изменить
            </button>
          </div>
        ) : (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-full border-2 border-dashed border-white/20 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors"
          >
            <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mb-4">
               <ImageIcon size={40} className="text-white" />
            </div>
            <p className="text-white/70 font-medium">Нажмите, чтобы открыть галерею</p>
            <p className="text-white/40 text-sm mt-1">Фото или видео</p>
          </div>
        )}
      </div>

      {selectedFile && (
        <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-4 bg-[#1a1a1a] rounded-2xl p-2 flex items-center gap-2">
          <input 
            type="text" 
            value={caption} 
            onChange={e => setCaption(e.target.value)} 
            placeholder="Добавить подпись..." 
            className="flex-1 bg-transparent text-white px-3 outline-none" 
          />
          <button onClick={handleSend} className="p-3 bg-blue-500 rounded-full text-white active:scale-95 transition-transform">
            <SendIcon size={20} />
          </button>
        </motion.div>
      )}

      <input type="file" ref={fileInputRef} hidden accept="image/*,video/*" onChange={handleFileChange} />
    </div>
  );
}
