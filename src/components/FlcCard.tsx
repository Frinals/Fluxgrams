import { motion, useMotionValue, useTransform } from 'framer-motion';

export default function FlcCard({ profile }: { profile: any }) {
  const theme = profile?.flc_theme || 'default';
  const balance = profile?.flc_balance || 0;
  const customText = profile?.flc_custom_text || 'FLC CARD';
  
  // Для 3D вращения
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [30, -30]);
  const rotateY = useTransform(x, [-100, 100], [-30, 30]);

  const styles = {
    default: { bg: 'linear-gradient(135deg, #1e1b4b, #4c1d95, #831843, #1e1b4b)', text: '#fff', border: 'rgba(255,255,255,0.2)', glow: 'rgba(139,92,246,0.5)' },
    snow: { bg: 'linear-gradient(135deg, #e0f2fe, #bae6fd, #7dd3fc)', text: '#0c4a6e', border: 'rgba(255,255,255,0.8)', glow: 'rgba(125,211,252,0.6)' },
    black: { bg: 'linear-gradient(135deg, #111111, #1a1a1a, #000000)', text: '#ffffff', border: 'rgba(255,255,255,0.1)', glow: 'rgba(0,0,0,0.8)' }
  }[theme as 'default' | 'snow' | 'black'] || { bg: 'linear-gradient(135deg, #1e1b4b, #4c1d95)', text: '#fff', border: 'rgba(255,255,255,0.2)', glow: 'rgba(139,92,246,0.5)' };

  return (
    <div className="flex items-center justify-center p-4" style={{ perspective: '1000px' }}>
      <motion.div
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDrag={(e, info) => { x.set(info.offset.x); y.set(info.offset.y); }}
        onDragEnd={() => { x.set(0); y.set(0); }}
        style={{ rotateX, rotateY, background: styles.bg, borderColor: styles.border, boxShadow: `0 20px 40px ${styles.glow}` }}
        whileTap={{ cursor: 'grabbing' }}
        className="w-80 h-48 rounded-3xl relative overflow-hidden flex flex-col justify-between p-5 border-2 cursor-grab"
      >
        {/* Блик для объема */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-50 pointer-events-none" />
        
        {/* Снежный эффект */}
        {theme === 'snow' && <div className="absolute inset-0 opacity-40 mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/snow.png')] animate-pulse pointer-events-none" />}

        <div className="flex justify-between items-start relative z-10">
          <div>
            <p className="text-[10px] uppercase tracking-widest font-bold opacity-60" style={{ color: styles.text }}>Flux Coin</p>
            <h3 className="text-xl font-black italic tracking-tighter" style={{ color: styles.text }}>{customText}</h3>
          </div>
          <div className="w-10 h-8 rounded bg-gradient-to-br from-yellow-300 to-yellow-600 shadow-inner border border-yellow-200/50" />
        </div>

        <div className="relative z-10">
          <p className="text-3xl font-bold tracking-widest font-mono" style={{ color: styles.text }}>
            {balance} <span className="text-sm font-sans opacity-70">FLC</span>
          </p>
          <div className="flex justify-between mt-2">
            <p className="text-[10px] font-bold opacity-70" style={{ color: styles.text }}>{profile?.display_name || 'USER'}</p>
            <p className="text-[10px] font-bold opacity-70" style={{ color: styles.text }}>12/28</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
