import { motion, useMotionValue, useTransform, useSpring, useMotionTemplate } from 'framer-motion';
import { useRef } from 'react';

// Иконка бесконтактной оплаты
const ContactlessIcon = ({ color }: { color: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-70">
    <path d="M8.5 14.5A4.24 4.24 0 0 1 7 11.5a4.24 4.24 0 0 1 1.5-3" />
    <path d="M11.5 17.5A8.49 8.49 0 0 1 9 11.5a8.49 8.49 0 0 1 2.5-6" />
    <path d="M14.5 20.5A12.73 12.73 0 0 1 11 11.5a12.73 12.73 0 0 1 3.5-9" />
  </svg>
);

// Иконка чипа (реалистичная)
const ChipIcon = () => (
  <svg width="45" height="35" viewBox="0 0 50 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="50" height="40" rx="6" fill="url(#chipGold)" />
    <path d="M0 13H15V0M0 27H15V40M50 13H35V0M50 27H35V40M15 13H35V27H15V13Z" stroke="#b48c22" strokeWidth="1.5" opacity="0.6"/>
    <path d="M10 20H40" stroke="#b48c22" strokeWidth="1.5" opacity="0.4"/>
    <defs>
      <linearGradient id="chipGold" x1="0" y1="0" x2="50" y2="40" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE047" />
        <stop offset="0.5" stopColor="#EAB308" />
        <stop offset="1" stopColor="#A16207" />
      </linearGradient>
    </defs>
  </svg>
);

export default function FlcCard({ profile }: { profile: any }) {
  const theme = profile?.flc_theme || 'default';
  const balance = profile?.flc_balance || 0;
  const customText = profile?.flc_custom_text || 'FLC CARD';
  
  const cardRef = useRef<HTMLDivElement>(null);

  // Значения для 3D наклона
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Пружины для плавности наклона
  const rotateX = useSpring(useTransform(y, [-150, 150], [25, -25]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-150, 150], [-25, 25]), { stiffness: 300, damping: 30 });

  // Значения для блика (Glare)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Настройки тем (градиенты и цвета)
  const themes = {
    default: { 
      bg: 'linear-gradient(135deg, #1e1b4b, #4c1d95, #831843, #1e1b4b)', 
      text: '#ffffff', 
      textMuted: 'rgba(255,255,255,0.6)', 
      glow: 'rgba(131, 24, 67, 0.4)',
      chipTheme: '#fff'
    },
    snow: { 
      bg: 'linear-gradient(135deg, #e0f2fe, #bae6fd, #7dd3fc, #38bdf8)', 
      text: '#0f172a', 
      textMuted: 'rgba(15, 23, 42, 0.6)', 
      glow: 'rgba(56, 189, 248, 0.4)',
      chipTheme: '#0f172a'
    },
    black: { 
      bg: 'linear-gradient(135deg, #111111, #1a1a1a, #2a2a2a, #000000)', 
      text: '#f8fafc', 
      textMuted: 'rgba(248, 250, 252, 0.5)', 
      glow: 'rgba(255, 255, 255, 0.15)',
      chipTheme: '#fff'
    },
    gold: { 
      bg: 'linear-gradient(135deg, #78350f, #b45309, #f59e0b, #fbbf24)', 
      text: '#fffbeb', 
      textMuted: 'rgba(255, 251, 235, 0.7)', 
      glow: 'rgba(245, 158, 11, 0.4)',
      chipTheme: '#fff'
    }
  };

  const currentTheme = themes[theme as keyof typeof themes] || themes.default;

  // Функция для отслеживания пальца/мыши для блика
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseXVal = e.clientX - rect.left;
    const mouseYVal = e.clientY - rect.top;
    
    // Обновляем координаты для блика (в процентах)
    mouseX.set((mouseXVal / width) * 100);
    mouseY.set((mouseYVal / height) * 100);
  };

  const handleMouseLeave = () => {
    mouseX.set(50);
    mouseY.set(50);
  };

  // Динамический фон для блика
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${mouseX}% ${mouseY}%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 60%)`;

  return (
    <div className="flex items-center justify-center p-6" style={{ perspective: '1500px' }}>
      
      {/* Свечение позади карты */}
      <motion.div 
        animate={{ opacity: [0.5, 0.8, 0.5], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-[280px] h-[170px] rounded-full blur-3xl pointer-events-none"
        style={{ background: currentTheme.glow }}
      />

      <motion.div
        ref={cardRef}
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.4}
        onDrag={(e: any, info) => { 
          x.set(info.offset.x); 
          y.set(info.offset.y); 
        }}
        onDragEnd={() => { 
          x.set(0); 
          y.set(0); 
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ 
          rotateX, 
          rotateY, 
          background: currentTheme.bg, 
          transformStyle: 'preserve-3d',
          boxShadow: '0 30px 40px -10px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.2)'
        }}
        whileTap={{ cursor: 'grabbing', scale: 1.05 }}
        className="w-[320px] h-[200px] rounded-2xl relative flex flex-col justify-between p-6 border border-white/20 shadow-2xl cursor-grab touch-none overflow-hidden"
      >
        
        {/* Динамический 3D блик */}
        <motion.div 
          className="absolute inset-0 z-0 pointer-events-none mix-blend-overlay"
          style={{ background: glareBackground }}
        />

        {/* Текстура/Шум (добавляет премиальности) */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          mixBlendMode: 'overlay'
        }} />

        {/* ВЕРХНЯЯ ЧАСТЬ (Логотип и Чип) */}
        <div className="flex justify-between items-start relative z-10" style={{ transform: 'translateZ(30px)' }}>
          <div>
            <p className="text-[10px] uppercase tracking-widest font-bold opacity-60 mb-0.5" style={{ color: currentTheme.text }}>Flux Coin</p>
            <h3 className="text-xl font-black italic tracking-tighter" style={{ color: currentTheme.text }}>{customText}</h3>
          </div>
          
          <div className="flex items-center gap-2">
            <ContactlessIcon color={currentTheme.text} />
            <ChipIcon />
          </div>
        </div>

        {/* СРЕДНЯЯ ЧАСТЬ (Баланс) */}
        <div className="relative z-10 mt-2" style={{ transform: 'translateZ(40px)' }}>
          <p className="text-3xl font-bold tracking-widest font-mono drop-shadow-md" style={{ color: currentTheme.text }}>
            {balance.toLocaleString('en-US')} <span className="text-sm font-sans font-medium opacity-60">FLC</span>
          </p>
        </div>

        {/* НИЖНЯЯ ЧАСТЬ (Имя и Срок) */}
        <div className="flex justify-between items-end relative z-10" style={{ transform: 'translateZ(20px)' }}>
          <div>
            <p className="text-[9px] uppercase tracking-wider mb-0.5 opacity-50" style={{ color: currentTheme.textMuted }}>Card Holder</p>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: currentTheme.text }}>
              {profile?.display_name || 'FLUX USER'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-wider mb-0.5 opacity-50" style={{ color: currentTheme.textMuted }}>Expires</p>
            <p className="text-xs font-bold tracking-widest font-mono" style={{ color: currentTheme.text }}>12/28</p>
          </div>
        </div>

        {/* Декоративные элементы для разных тем */}
        {theme === 'snow' && <div className="absolute top-0 right-0 w-32 h-32 bg-white/30 blur-2xl rounded-full pointer-events-none" />}
        {theme === 'gold' && <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />}
      </motion.div>
    </div>
  );
}
