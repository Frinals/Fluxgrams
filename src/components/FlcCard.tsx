import { motion } from 'framer-motion';

// Иконка NFC (бесконтактная оплата)
const ContactlessIcon = ({ color }: { color: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-70">
    <path d="M8.5 14.5A4.24 4.24 0 0 1 7 11.5a4.24 4.24 0 0 1 1.5-3" />
    <path d="M11.5 17.5A8.49 8.49 0 0 1 9 11.5a8.49 8.49 0 0 1 2.5-6" />
    <path d="M14.5 20.5A12.73 12.73 0 0 1 11 11.5a12.73 12.73 0 0 1 3.5-9" />
  </svg>
);

// Объемный чип
const ChipIcon = () => (
  <div className="w-[45px] h-[34px] rounded-md relative overflow-hidden shadow-inner flex flex-col justify-between p-1.5"
       style={{ background: 'linear-gradient(135deg, #fef08a 0%, #ca8a04 50%, #eab308 100%)', border: '1px solid rgba(255,255,255,0.3)' }}>
    <div className="flex justify-between w-full h-full opacity-40">
      <div className="w-[1px] h-full bg-black/50 ml-2" />
      <div className="w-[1px] h-full bg-black/50 mr-2" />
    </div>
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-[60%] h-[40%] border border-black/30 rounded-sm" />
    </div>
  </div>
);

export default function FlcCard({ profile }: { profile: any }) {
  const theme = profile?.flc_theme || 'default';
  const balance = profile?.flc_balance || 0;
  const customText = profile?.flc_custom_text || 'FLC CARD';
  
  // Настройки тем (градиенты и цвета текста)
  const themes = {
    default: { 
      bg: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 40%, #831843 100%)', 
      text: '#ffffff', 
      textMuted: 'rgba(255,255,255,0.6)', 
      glow1: 'rgba(131, 24, 67, 0.6)',
      glow2: 'rgba(76, 29, 149, 0.6)',
    },
    snow: { 
      bg: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 40%, #38bdf8 100%)', 
      text: '#0f172a', 
      textMuted: 'rgba(15, 23, 42, 0.6)', 
      glow1: 'rgba(56, 189, 248, 0.5)',
      glow2: 'rgba(255, 255, 255, 0.8)',
    },
    black: { 
      bg: 'linear-gradient(135deg, #111111 0%, #27272a 50%, #000000 100%)', 
      text: '#f8fafc', 
      textMuted: 'rgba(248, 250, 252, 0.5)', 
      glow1: 'rgba(255, 255, 255, 0.1)',
      glow2: 'rgba(255, 255, 255, 0.05)',
    },
    gold: { 
      bg: 'linear-gradient(135deg, #451a03 0%, #b45309 50%, #fbbf24 100%)', 
      text: '#fffbeb', 
      textMuted: 'rgba(255, 251, 235, 0.7)', 
      glow1: 'rgba(245, 158, 11, 0.5)',
      glow2: 'rgba(254, 240, 138, 0.3)',
    }
  };

  const currentTheme = themes[theme as keyof typeof themes] || themes.default;

  return (
    <div className="flex items-center justify-center p-4" style={{ perspective: '1000px' }}>
      
      {/* Свечение позади карты */}
      <div 
        className="absolute w-[280px] h-[180px] blur-[60px] opacity-60 pointer-events-none rounded-full"
        style={{ background: currentTheme.glow1 }}
      />

      <motion.div
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.2}
        whileTap={{ scale: 0.96, rotate: 2 }}
        className="relative w-[320px] h-[200px] rounded-[32px] overflow-hidden cursor-grab touch-none border border-white/20 shadow-2xl"
        style={{ background: currentTheme.bg }}
      >
        {/* Декоративные светящиеся сферы внутри карты (создают объем) */}
        <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full blur-[40px] opacity-50 pointer-events-none" style={{ background: currentTheme.glow2 }} />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full blur-[30px] opacity-40 pointer-events-none" style={{ background: currentTheme.glow1 }} />

        {/* Стеклянный блик (переливается) */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 opacity-50 pointer-events-none" />

        {/* Контент карты */}
        <div className="relative z-10 w-full h-full flex flex-col justify-between p-6">
          
          {/* Верхняя часть (Логотип, NFC, Чип) */}
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold opacity-60 mb-0.5" style={{ color: currentTheme.text }}>Flux Coin</p>
              <h3 className="text-xl font-black italic tracking-tighter" style={{ color: currentTheme.text }}>{customText}</h3>
            </div>
            
            <div className="flex items-center gap-2">
              <ContactlessIcon color={currentTheme.text} />
              <ChipIcon />
            </div>
          </div>

          {/* Баланс */}
          <div className="mt-2">
            <p className="text-3xl font-bold tracking-widest font-mono drop-shadow-md" style={{ color: currentTheme.text }}>
              {balance.toLocaleString('en-US')} <span className="text-sm font-sans font-medium opacity-60">FLC</span>
            </p>
          </div>

          {/* Нижняя часть (Имя и Срок) */}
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
  );
}
