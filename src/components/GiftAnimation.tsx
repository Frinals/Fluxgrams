import { motion } from 'framer-motion';

export default function GiftAnimation({ type = 'heart', size = 100 }: { type?: 'heart' | 'mask', size?: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size, perspective: '1000px' }}>
      <motion.div
        animate={{ rotateY: 360 }}
        transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
        className="relative w-full h-full flex items-center justify-center drop-shadow-[0_10px_15px_rgba(0,0,0,0.5)]"
      >
        {type === 'heart' ? (
          <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 24 24" fill="url(#heartGrad)">
            <defs>
              <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff7eb3" />
                <stop offset="50%" stopColor="#ff0066" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>
            </defs>
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        ) : (
          <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 100 100" fill="#111" stroke="#00ffcc" strokeWidth="2">
            {/* 3D Маска Анонимуса */}
            <path d="M50 10 C20 10 10 30 10 50 C10 70 20 90 50 90 C80 90 90 70 90 50 C90 30 80 10 50 10 Z" />
            <path d="M25 45 Q35 35 45 45" fill="none" />
            <path d="M55 45 Q65 35 75 45" fill="none" />
            <path d="M40 60 Q50 75 60 60" fill="none" />
            <path d="M30 70 Q50 85 70 70" fill="none" />
            <circle cx="35" cy="45" r="3" fill="#00ffcc" />
            <circle cx="65" cy="45" r="3" fill="#00ffcc" />
          </svg>
        )}
      </motion.div>
    </div>
  );
}
