import { motion } from 'framer-motion';

export default function GiftAnimation({ type = 'heart', size = 100 }: { type?: 'heart' | 'mask' | 'crown', size?: number }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <motion.div
        // Плавное парение
        animate={{ y: [0, -6, 0], scale: [1, 1.02, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-full h-full flex items-center justify-center"
        style={{ 
          filter: type === 'heart' ? 'drop-shadow(0 10px 15px rgba(220, 38, 38, 0.5))' 
                : type === 'mask' ? 'drop-shadow(0 10px 15px rgba(0, 0, 0, 0.6))' 
                : 'drop-shadow(0 10px 20px rgba(234, 179, 8, 0.6))' // Свечение для короны
        }}
      >
        {/* --- СЕРДЦЕ --- */}
        {type === 'heart' && (
          <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="heartMain" cx="30%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ff6b6b" />
                <stop offset="40%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </radialGradient>
              <linearGradient id="heartGloss" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="0.8" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Тень */}
            <path d="M50 88 C50 88 10 55 10 30 C10 15 25 10 35 15 C45 20 50 30 50 30 C50 30 55 20 65 15 C75 10 90 15 90 30 C90 55 50 88 50 88Z" fill="#450a0a" transform="translate(0, 5)" />
            {/* Основное сердце */}
            <path d="M50 85 C50 85 12 52 12 30 C12 16 26 12 35 16 C44 20 50 30 50 30 C50 30 56 20 65 16 C74 12 88 16 88 30 C88 52 50 85 50 85Z" fill="url(#heartMain)" />
            {/* Глянцевый блик */}
            <path d="M25 28 C30 20 40 20 45 25 C40 25 32 35 32 45 C28 40 22 35 25 28Z" fill="url(#heartGloss)" />
            <ellipse cx="72" cy="30" rx="5" ry="3" transform="rotate(-30 72 30)" fill="white" fillOpacity="0.4" />
          </svg>
        )}

        {/* --- МАСКА АНОНИМУСА (ГАЙ ФОКС) --- */}
        {type === 'mask' && (
          <svg width={size * 0.95} height={size * 0.95} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="faceGrad" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="80%" stopColor="#e0e0e0" />
                <stop offset="100%" stopColor="#b0b0b0" />
              </radialGradient>
              <linearGradient id="maskShadow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="black" stopOpacity="0" />
                <stop offset="100%" stopColor="black" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            {/* Черные волосы */}
            <path d="M50 2 C20 2 5 20 5 45 C5 55 15 60 15 60 L20 35 C20 15 35 5 50 5 C65 5 80 15 80 35 L85 60 C85 60 95 55 95 45 C95 20 80 2 50 2 Z" fill="#111" />
            {/* Основа лица */}
            <path d="M15 40 C15 20 30 10 50 10 C70 10 85 20 85 40 C85 65 75 90 50 95 C25 90 15 65 15 40 Z" fill="url(#faceGrad)" />
            {/* Тень на подбородке */}
            <path d="M15 40 C15 65 25 90 50 95 C75 90 85 65 85 40 C85 60 70 80 50 85 C30 80 15 60 15 40 Z" fill="url(#maskShadow)" />
            {/* Брови */}
            <path d="M22 35 Q32 22 42 35" fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M78 35 Q68 22 58 35" fill="none" stroke="#111" strokeWidth="3.5" strokeLinecap="round" />
            {/* Глаза */}
            <path d="M25 45 Q35 38 42 45 Q35 52 25 45 Z" fill="#222" />
            <path d="M75 45 Q65 38 58 45 Q65 52 75 45 Z" fill="#222" />
            {/* Нос */}
            <path d="M50 45 L46 60 Q50 63 54 60 Z" fill="#d0d0d0" opacity="0.6" />
            {/* Усы */}
            <path d="M50 65 C45 65 30 55 15 60 C25 70 35 68 45 70 C48 71 50 75 50 75 C50 75 52 71 55 70 C65 68 75 70 85 60 C70 55 55 65 50 65 Z" fill="#111" />
            {/* Бородка */}
            <path d="M45 75 L50 92 L55 75 Q50 78 45 75 Z" fill="#111" />
            {/* Ухмылка */}
            <path d="M40 73 Q50 80 60 73" fill="none" stroke="#111" strokeWidth="1.5" strokeLinecap="round" />
            {/* Румянец */}
            <ellipse cx="22" cy="55" rx="6" ry="4" fill="#ff9999" opacity="0.3" transform="rotate(-15 22 55)" />
            <ellipse cx="78" cy="55" rx="6" ry="4" fill="#ff9999" opacity="0.3" transform="rotate(15 78 55)" />
          </svg>
        )}

        {/* --- АЛМАЗНАЯ КОРОНА --- */}
        {type === 'crown' && (
          <svg width={size * 0.95} height={size * 0.95} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              {/* Золотой градиент */}
              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="40%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#854d0e" />
              </linearGradient>
              {/* Градиент для алмазов */}
              <linearGradient id="diamondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="50%" stopColor="#bae6fd" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            
            {/* Тень короны */}
            <path d="M15 75 L10 35 L30 55 L50 25 L70 55 L90 35 L85 75 Z" fill="#422006" transform="translate(0, 5)" />
            
            {/* Основа короны (золото) */}
            <path d="M15 70 L10 30 L30 50 L50 20 L70 50 L90 30 L85 70 Z" fill="url(#goldGrad)" stroke="#a16207" strokeWidth="2" strokeLinejoin="round"/>
            
            {/* Нижняя кайма */}
            <path d="M15 70 L85 70 L83 78 L17 78 Z" fill="url(#goldGrad)" stroke="#a16207" strokeWidth="1.5" />
            
            {/* Алмазы на зубцах */}
            <polygon points="10,30 15,25 20,30 15,35" fill="url(#diamondGrad)" stroke="#fff" strokeWidth="1" />
            <polygon points="45,20 50,12 55,20 50,26" fill="url(#diamondGrad)" stroke="#fff" strokeWidth="1" />
            <polygon points="80,30 85,25 90,30 85,35" fill="url(#diamondGrad)" stroke="#fff" strokeWidth="1" />
            
            {/* Красные рубины */}
            <circle cx="30" cy="58" r="4" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
            <circle cx="70" cy="58" r="4" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
            
            {/* Синий сапфир по центру */}
            <polygon points="50,45 55,52 50,60 45,52" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1" />
            
            {/* Блик на металле */}
            <path d="M17 73 L83 73" stroke="#fef08a" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
          </svg>
        )}
      </motion.div>
    </div>
  );
}
