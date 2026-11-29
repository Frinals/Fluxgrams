import { motion } from 'framer-motion';

export default function GiftAnimation({ size = 100 }: { size?: number }) {
  return (
    <motion.div 
      animate={{ rotateY: 360 }} 
      transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
      className="relative flex items-center justify-center" 
      style={{ width: size, height: size, perspective: '1000px' }}
    >
      {/* Задняя часть сердца (тень) */}
      <svg width={size} height={size} viewBox="0 0 24 24" fill="#991b1b" className="absolute translate-x-1 translate-y-1 opacity-50">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
      </svg>
      
      {/* Передняя часть сердца */}
      <svg width={size} height={size} viewBox="0 0 24 24" fill="url(#heartGrad)" className="relative z-10 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
        <defs>
          <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff7eb3" />
            <stop offset="100%" stopColor="#ff0066" />
          </linearGradient>
        </defs>
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
      </svg>

      {/* Стрела, пронзающая сердце */}
      <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute z-20 rotate-45 drop-shadow-lg">
        <line x1="4" y1="20" x2="20" y2="4"></line>
        <polyline points="14 4 20 4 20 10"></polyline>
        <line x1="7" y1="17" x2="9" y2="15"></line>
        <line x1="5" y1="19" x2="7" y2="17"></line>
      </svg>
    </motion.div>
  );
}
