import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useMemo } from 'react';

// ✅ ИКОНКА NFC
const ContactlessIcon = ({ color }: { color: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-70">
    <path d="M8.5 14.5A4.24 4.24 0 0 1 7 11.5a4.24 4.24 0 0 1 1.5-3" />
    <path d="M11.5 17.5A8.49 8.49 0 0 1 9 11.5a8.49 8.49 0 0 1 2.5-6" />
    <path d="M14.5 20.5A12.73 12.73 0 0 1 11 11.5a12.73 12.73 0 0 1 3.5-9" />
  </svg>
);

// ✅ 3D ЧИП (Только CSS, без тяжелых SVG)
const ChipIcon = () => (
  <div 
    className="w-[38px] h-[28px] rounded-md relative overflow-hidden flex flex-col justify-between p-1 shadow-inner"
    style={{ 
      background: 'linear-gradient(135deg, #fef08a 0%, #ca8a04 40%, #eab308 70%, #854d0e 100%)', 
      border: '1px solid rgba(255,255,255,0.4)' 
    }}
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

  // ✅ КЕШИРУЕМ QR-КОД (чтобы не дергать API каждый раз)
  const qrUrl = useMemo(() => {
    if (!user?.id) return '';
    const profileUrl = `https://frinals.github.io/Fluxgrams/?user_id=${user.id}`;
    const qrColor = theme === 'snow' || theme === 'light' ? '000000' : 'ffffff';
    return `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(profileUrl)}&color=${qrColor}&bgcolor=transparent`;
  }, [user?.id, theme]);

  // ✅ ТЕМЫ (Используем градиенты вместо тяжелых blur)
  const themes = {
    default: { 
      bg: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 40%, #831843 100%)', 
      text: '#ffffff', 
      textMuted: 'rgba(255,255,255,0.6)', 
      glow1: 'radial-gradient(circle, rgba(131, 24, 67, 0.4) 0%, transparent 70%)', 
      glow2: 'radial-gradient(circle, rgba(76, 29, 149, 0.4) 0%, transparent 70%)' 
    },
    snow: { 
      bg: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 40%, #38bdf8 100%)', 
      text: '#0f172a', 
      textMuted: 'rgba(15, 23, 42, 0.6)', 
      glow1: 'radial-gradient(circle, rgba(56, 189, 248, 0.4) 0%, transparent 70%)', 
      glow2: 'radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, transparent 70%)' 
    },
    black: { 
      bg: 'linear-gradient(135deg, #111111 0%, #27272a 50%, #000000 100%)', 
      text: '#f8fafc', 
      textMuted: 'rgba(248, 250, 252, 0.5)', 
      glow1: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)', 
      glow2: 'radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 70%)' 
    },
    gold: { 
      bg: 'linear-gradient(135deg, #451a03 0%, #b45309 50%, #fbbf24 100%)', 
      text: '#fffbeb', 
      textMuted: 'rgba(255, 251, 235, 0.7)', 
      glow1: 'radial-gradient(circle, rgba(245, 158, 11, 0.4) 0%, transparent 70%)', 
      glow2: 'radial-gradient(circle, rgba(254, 240, 138, 0.4) 0%, transparent 70%)' 
    }
  };

  const currentTheme = themes[theme as keyof typeof themes] || themes.default;

  return (
    <div className="flex flex-col items-center justify-center p-4" style={{ perspective: '1000px' }}>
      
      <div className="relative">
        {/* ✅ Легкое фоновое свечение (вместо тяжелого blur) */}
        <div 
          className="absolute inset-0 opacity-40 pointer-events-none rounded-full" 
          style={{ background: currentTheme.glow1 }} 
        />

        <motion.div
          // ✅ Убрали drag и whileTap, чтобы не было лагов при касании
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="relative w-[320px] h-[200px] rounded-[32px] overflow-hidden border border-white/20 shadow-2xl select-none"
          style={{ background: currentTheme.bg, willChange: 'transform' }}
        >
          {/* Декоративные пятна (через радиальные градиенты, а не blur) */}
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none" style={{ background: currentTheme.glow2 }} />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full pointer-events-none" style={{ background: currentTheme.glow1 }} />
          
          {/* Глянцевый блик */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-60 pointer-events-none" />

          <div className="relative z-10 w-full h-full flex flex-col justify-between p-5">
            
            {/* ВЕРХНЯЯ ЧАСТЬ */}
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold opacity-60 mb-0.5" style={{ color: currentTheme.text }}>
                  Flux Coin
                </p>
                <h3 className="text-xl font-black italic tracking-tighter" style={{ color: currentTheme.text }}>
                  {customText}
                </h3>
              </div>
              
              <div className="flex items-center gap-2">
                <ContactlessIcon color={currentTheme.text} />
                <ChipIcon />
                {/* ✅ QR-КОД */}
                {qrUrl && (
                  <div className="w-10 h-10 bg-white/10 rounded-md p-0.5 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                    <img 
                      src={qrUrl} 
                      alt="QR" 
                      className="w-full h-full object-contain" 
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* ЦЕНТР (Баланс) */}
            <div className="mt-2">
              <p 
                className="text-3xl font-bold tracking-widest font-mono drop-shadow-md" 
                style={{ color: currentTheme.text }}
              >
                {balance.toLocaleString('en-US')} 
                <span className="text-sm font-sans font-medium opacity-60 ml-1">FLC</span>
              </p>
            </div>

            {/* НИЗ (Имя и Срок) */}
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[9px] uppercase tracking-wider mb-0.5 opacity-50" style={{ color: currentTheme.textMuted }}>
                  Card Holder
                </p>
                <p 
                  className="text-xs font-bold uppercase tracking-widest truncate max-w-[150px]" 
                  style={{ color: currentTheme.text }}
                >
                  {profile?.display_name || 'FLUX USER'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-wider mb-0.5 opacity-50" style={{ color: currentTheme.textMuted }}>
                  Expires
                </p>
                <p 
                  className="text-xs font-bold tracking-widest font-mono" 
                  style={{ color: currentTheme.text }}
                >
                  12/28
                </p>
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </div>
  );
              }
