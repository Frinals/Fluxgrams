import { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { XIcon } from '@/components/Icons';

// ✅ ИКОНКА NFC
const ContactlessIcon = ({ color }: { color: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-70">
    <path d="M8.5 14.5A4.24 4.24 0 0 1 7 11.5a4.24 4.24 0 0 1 1.5-3" />
    <path d="M11.5 17.5A8.49 8.49 0 0 1 9 11.5a8.49 8.49 0 0 1 2.5-6" />
    <path d="M14.5 20.5A12.73 12.73 0 0 1 11 11.5a12.73 12.73 0 0 1 3.5-9" />
  </svg>
);

// ✅ 3D ЧИП
const ChipIcon = () => (
  <div 
    className="w-[38px] h-[28px] rounded-md relative overflow-hidden flex flex-col justify-between p-1 shadow-inner"
    style={{ background: 'linear-gradient(135deg, #fef08a 0%, #ca8a04 40%, #eab308 70%, #854d0e 100%)', border: '1px solid rgba(255,255,255,0.4)' }}
  >
    <div className="flex justify-between w-full h-full opacity-40">
      <div className="w-[1px] h-full bg-black/60 ml-1.5" />
      <div className="w-[1px] h-full bg-black/60 mr-1.5" />
    </div>
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-[60%] h-[45%] border border-black/40 rounded-sm" />
    </div>
  </div>
);

export default function FlcCard({ profile }: { profile: any }) {
  const { user } = useAuth();
  const theme = profile?.flc_theme || 'default';
  const balance = profile?.flc_balance || 0;
  const customText = profile?.flc_custom_text || 'FLC CARD';
  
  const [showShare, setShowShare] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // ✅ 3D-ЛОГИКА
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-150, 150], [20, -20]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-150, 150], [-20, 20]), { stiffness: 300, damping: 30 });

  // ✅ ССЫЛКА И QR-КОД (Кешируем, чтобы не дергать базу)
  const profileUrl = `https://frinals.github.io/Fluxgrams/?user_id=${user?.id || ''}`;
  
  const qrUrlSmall = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(profileUrl)}&color=000000&bgcolor=ffffff`;
  }, [profileUrl]);

  const qrUrlLarge = useMemo(() => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(profileUrl)}&color=111827&bgcolor=ffffff`;
  }, [profileUrl]);

  // ✅ ФУНКЦИЯ "ПОДЕЛИТЬСЯ"
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Flux Messenger',
          text: `Привет! Вот моя карта FLC: ${profile?.display_name || 'Пользователь'}. Скачай приложение:`,
          url: profileUrl,
        });
        return;
      } catch (err) {}
    }
    setShowShare(true);
  };

  // ✅ ТЕМЫ (Свечение через градиенты, чтобы не лагало)
  const themes = {
    default: { 
      bg: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 40%, #831843 100%)', 
      text: '#ffffff', 
      textMuted: 'rgba(255,255,255,0.6)', 
      glow1: 'radial-gradient(circle, rgba(131, 24, 67, 0.5) 0%, transparent 70%)', 
      glow2: 'radial-gradient(circle, rgba(76, 29, 149, 0.5) 0%, transparent 70%)' 
    },
    snow: { 
      bg: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 40%, #38bdf8 100%)', 
      text: '#0f172a', 
      textMuted: 'rgba(15, 23, 42, 0.6)', 
      glow1: 'radial-gradient(circle, rgba(56, 189, 248, 0.5) 0%, transparent 70%)', 
      glow2: 'radial-gradient(circle, rgba(255, 255, 255, 0.7) 0%, transparent 70%)' 
    },
    black: { 
      bg: 'linear-gradient(135deg, #111111 0%, #27272a 50%, #000000 100%)', 
      text: '#f8fafc', 
      textMuted: 'rgba(248, 250, 252, 0.5)', 
      glow1: 'radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 70%)', 
      glow2: 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 70%)' 
    },
    gold: { 
      bg: 'linear-gradient(135deg, #451a03 0%, #b45309 50%, #fbbf24 100%)', 
      text: '#fffbeb', 
      textMuted: 'rgba(255, 251, 235, 0.7)', 
      glow1: 'radial-gradient(circle, rgba(245, 158, 11, 0.5) 0%, transparent 70%)', 
      glow2: 'radial-gradient(circle, rgba(254, 240, 138, 0.4) 0%, transparent 70%)' 
    }
  };

  const currentTheme = themes[theme as keyof typeof themes] || themes.default;

  return (
    <div className="flex flex-col items-center justify-center p-4" style={{ perspective: '1200px' }}>
      
      <div className="relative">
        {/* Легкое фоновое свечение (без тяжелого blur) */}
        <div className="absolute inset-0 opacity-60 pointer-events-none rounded-full" style={{ background: currentTheme.glow1 }} />

        <motion.div
          ref={cardRef}
          drag
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.4}
          onDrag={(e, info) => { x.set(info.offset.x); y.set(info.offset.y); }}
          onDragEnd={() => { x.set(0); y.set(0); }}
          style={{ rotateX, rotateY, background: currentTheme.bg, transformStyle: 'preserve-3d' }}
          className="relative w-[320px] h-[200px] rounded-[32px] overflow-hidden cursor-grab touch-none border border-white/20 shadow-2xl"
        >
          {/* Декоративные пятна на фоне карты */}
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none" style={{ background: currentTheme.glow2 }} />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full pointer-events-none" style={{ background: currentTheme.glow1 }} />
          
          {/* Глянцевый блик */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-60 pointer-events-none" />

          <div className="relative z-10 w-full h-full flex flex-col justify-between p-5" style={{ transform: 'translateZ(30px)' }}>
            {/* ВЕРХ: Логотип, NFC, Чип, QR */}
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold opacity-60 mb-0.5" style={{ color: currentTheme.text }}>Flux Coin</p>
                <h3 className="text-xl font-black italic tracking-tighter" style={{ color: currentTheme.text }}>{customText}</h3>
              </div>
              
              <div className="flex items-center gap-2">
                <ContactlessIcon color={currentTheme.text} />
                <ChipIcon />
                {/* ✅ QR-код в углу карты (белый фон для читаемости) */}
                {qrUrlSmall && (
                  <div className="w-10 h-10 bg-white rounded-md p-0.5 shadow-sm">
                    <img src={qrUrlSmall} alt="QR" className="w-full h-full object-contain" loading="lazy" />
                  </div>
                )}
              </div>
            </div>

            {/* ЦЕНТР: Баланс */}
            <div className="mt-2">
              <p className="text-3xl font-bold tracking-widest font-mono drop-shadow-md" style={{ color: currentTheme.text }}>
                {balance.toLocaleString('en-US')} <span className="text-sm font-sans font-medium opacity-60">FLC</span>
              </p>
            </div>

            {/* НИЗ: Имя и Срок */}
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[9px] uppercase tracking-wider mb-0.5 opacity-50" style={{ color: currentTheme.textMuted }}>Card Holder</p>
                <p className="text-xs font-bold uppercase tracking-widest truncate max-w-[150px]" style={{ color: currentTheme.text }}>
                  {profile?.display_name || 'FLUX USER'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-wider mb-0.5 opacity-50" style={{ color: currentTheme.textMuted }}>Expires</p>
                <p className="text-xs font-bold tracking-widest font-mono" style={{ color: currentTheme.text }}>12/28</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ✅ КНОПКА "ПОДЕЛИТЬСЯ" (Вернули) */}
      <button 
        onClick={handleShare}
        className="mt-6 px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white font-medium text-sm flex items-center gap-2 transition-all active:scale-95"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
        Поделиться картой
      </button>

      {/* ✅ МОДАЛКА С БОЛЬШИМ QR (Вернули) */}
      <AnimatePresence>
        {showShare && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setShowShare(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="rounded-3xl p-6 w-full max-w-sm bg-[#111827] border border-white/10 shadow-2xl text-center" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">Мой QR-код</h2>
                <button onClick={() => setShowShare(false)} className="p-2 bg-white/5 rounded-full text-gray-400 hover:text-white"><XIcon size={20} /></button>
              </div>

              <div className="bg-white p-4 rounded-2xl w-64 h-64 mx-auto mb-6 flex items-center justify-center shadow-lg">
                <img src={qrUrlLarge} alt="QR Code" className="w-full h-full object-contain" />
              </div>

              <p className="text-sm text-gray-400 mb-6">
                Наведи камеру другого телефона на этот код, чтобы открыть мой профиль в Flux.
              </p>

              <button 
                onClick={() => {
                  navigator.clipboard.writeText(profileUrl);
                  alert('Ссылка на профиль скопирована!');
                }}
                className="w-full py-3 rounded-xl font-bold text-white bg-blue-500 hover:bg-blue-600 transition-colors"
              >
                Скопировать ссылку
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
