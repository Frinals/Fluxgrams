import { motion } from 'framer-motion';

export default function FlcCard({ profile, size = 'full' }: { profile: any, size?: 'full' | 'small' }) {
  const theme = profile?.flc_theme || 'default';
  const balance = profile?.flc_balance || 0;
  const customText = profile?.flc_custom_text || 'FLC CARD';
  const name = profile?.display_name || 'USER';

  // Настройки стилей в зависимости от темы
  const getThemeStyles = () => {
    switch (theme) {
      case 'snow':
        return {
          bg: 'linear-gradient(135deg, #e0f2fe, #bae6fd, #7dd3fc)',
          textColor: '#0c4a6e', // Темно-синий текст для контраста
          coinText: '#0369a1',
          decoration: <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/snow.png')] animate-pulse" />,
          border: 'border-blue-200/50',
          glow: 'shadow-[0_10px_40px_rgba(125,211,252,0.5)]'
        };
      case 'black':
        return {
          bg: 'linear-gradient(135deg, #111111, #1a1a1a, #000000)',
          textColor: '#ffffff',
          coinText: '#888888',
          decoration: null,
          border: 'border-white/10',
          glow: 'shadow-[0_10px_40px_rgba(0,0,0,0.8)]'
        };
      default: // Фиолетовый (стандарт)
        return {
          bg: 'linear-gradient(135deg, #1e1b4b, #4c1d95, #831843, #1e1b4b)',
          textColor: '#ffffff',
          coinText: 'rgba(255,255,255,0.6)',
          decoration: null,
          border: 'border-white/20',
          glow: 'shadow-[0_10px_40px_rgba(139,92,246,0.4)]'
        };
    }
  };

  const s = getThemeStyles();

  return (
    <motion.div 
      whileHover={{ scale: 1.02, rotateY: 10, rotateX: 5 }}
      whileTap={{ scale: 0.98, rotateY: 0, rotateX: 0 }}
      className={`relative rounded-[2rem] overflow-hidden flex flex-col justify-between p-5 ${s.glow} ${s.border} border`}
      style={{ 
        background: s.bg,
        backgroundSize: theme === 'default' ? '300% 300%' : 'cover',
        animation: theme === 'default' ? 'gradientShift 5s ease infinite' : 'none',
        width: size === 'full' ? '100%' : '280px',
        height: size === 'full' ? '200px' : '180px'
      }}
    >
      {s.decoration}

      {/* Верхняя часть */}
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-[10px] uppercase tracking-widest font-bold opacity-60" style={{ color: s.textColor }}>Flux Coin</p>
          <h3 className="text-xl font-black italic tracking-tighter" style={{ color: s.textColor }}>{customText}</h3>
        </div>
        <div className={`w-10 h-8 rounded bg-gradient-to-br from-yellow-300 to-yellow-600 shadow-inner border border-yellow-200/50`} />
      </div>

      {/* Нижняя часть */}
      <div className="relative z-10">
        <p className="text-3xl font-bold tracking-widest font-mono" style={{ color: s.textColor }}>
          {balance} <span className="text-sm font-sans" style={{ color: s.coinText }}>FLC</span>
        </p>
        <div className="flex justify-between mt-2">
          <p className="text-[10px] font-bold" style={{ color: s.coinText }}>{name}</p>
          <p className="text-[10px] font-bold" style={{ color: s.coinText }}>12/28</p>
        </div>
      </div>

      {/* Блик */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full animate-[shine_3s_infinite] pointer-events-none" />
    </motion.div>
  );
}
