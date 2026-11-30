import { motion } from 'framer-motion';

export default function GiftAnimation({ size = 100 }: { size?: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size, perspective: '1000px' }}>
      <motion.div
        animate={{ rotateY: 360 }}
        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* 3D Сердце */}
        <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24" fill="url(#heartGrad)" className="drop-shadow-[0_10px_15px_rgba(239,68,68,0.6)]">
          <defs>
            <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ff7eb3" />
              <stop offset="50%" stopColor="#ff0066" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
          </defs>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
        </svg>
        
        {/* Стрела */}
        <motion.svg 
          animate={{ x: [20, 0, 0], opacity: [0, 1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
          width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" 
          className="absolute z-10 rotate-45"
        >
          <line x1="2" y1="22" x2="22" y2="2"></line>
          <polyline points="16 2 22 2 22 8"></polyline>
        </motion.svg>
      </motion.div>
    </div>
  );
}
