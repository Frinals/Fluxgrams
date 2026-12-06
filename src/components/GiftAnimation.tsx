import { motion } from 'framer-motion';

export default function GiftAnimation({ type = 'heart', size = 100 }: { type?: 'heart' | 'mask', size?: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <motion.div
        // Плавное парение и пульсация вместо вращения
        animate={{ 
          y: [0, -8, 0],
          scale: [1, 1.05, 1],
        }}
        transition={{ 
          duration: 3, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        className="relative w-full h-full flex items-center justify-center"
        style={{ 
          filter: type === 'heart' 
            ? 'drop-shadow(0 10px 20px rgba(239, 68, 68, 0.6))' 
            : 'drop-shadow(0 10px 20px rgba(0, 255, 204, 0.4))' 
        }}
      >
        {type === 'heart' ? (
          // КРАСИВОЕ ГЛЯНЦЕВОЕ СЕРДЦЕ
          <svg width={size * 0.85} height={size * 0.85} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="heartGrad" x1="10%" y1="10%" x2="90%" y2="90%">
                <stop offset="0%" stopColor="#ff7eb3" />
                <stop offset="40%" stopColor="#ff0066" />
                <stop offset="100%" stopColor="#800033" />
              </linearGradient>
              <linearGradient id="heartHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="0.8" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Тень сердца */}
            <path d="M50 88 C50 88 10 55 10 30 C10 15 25 10 35 15 C45 20 50 30 50 30 C50 30 55 20 65 15 C75 10 90 15 90 30 C90 55 50 88 50 88Z" fill="#4a001a" transform="translate(0, 4)" />
            {/* Основное сердце */}
            <path d="M50 85 C50 85 12 52 12 30 C12 16 26 12 35 16 C44 20 50 30 50 30 C50 30 56 20 65 16 C74 12 88 16 88 30 C88 52 50 85 50 85Z" fill="url(#heartGrad)" />
            {/* Блик (объем) */}
            <path d="M25 28 C30 20 40 20 45 25 C40 25 32 35 32 45 C28 40 22 35 25 28Z" fill="url(#heartHighlight)" />
          </svg>
        ) : (
          // СТИЛЬНАЯ МАСКА АНОНИМУСА
          <svg width={size * 0.85} height={size * 0.85} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="maskGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2a2a2a" />
                <stop offset="100%" stopColor="#000000" />
              </linearGradient>
              <linearGradient id="neonGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00ffcc" />
                <stop offset="100%" stopColor="#0066ff" />
              </linearGradient>
            </defs>
            {/* Контур маски */}
            <path d="M50 10 C20 10 5 30 5 55 C5 80 25 95 50 95 C75 95 95 80 95 55 C95 30 80 10 50 10Z" fill="url(#maskGrad)" stroke="url(#neonGlow)" strokeWidth="2"/>
            {/* Брови и глаза */}
            <path d="M25 40 Q35 30 45 42" fill="none" stroke="url(#neonGlow)" strokeWidth="3" strokeLinecap="round"/>
            <path d="M55 42 Q65 30 75 40" fill="none" stroke="url(#neonGlow)" strokeWidth="3" strokeLinecap="round"/>
            <circle cx="35" cy="50" r="3" fill="url(#neonGlow)" />
            <circle cx="65" cy="50" r="3" fill="url(#neonGlow)" />
            {/* Усы и улыбка */}
            <path d="M35 65 Q50 75 65 65" fill="none" stroke="url(#neonGlow)" strokeWidth="2" strokeLinecap="round"/>
            <path d="M40 70 Q50 85 60 70" fill="none" stroke="url(#neonGlow)" strokeWidth="2" strokeLinecap="round"/>
            <path d="M50 65 L50 80" stroke="url(#neonGlow)" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        )}
      </motion.div>
    </div>
  );
}
