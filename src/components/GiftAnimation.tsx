import { motion } from 'framer-motion';

export type GiftType = 'heart' | 'mask' | 'crown' | 'mic' | 'headphones' | 'lightstick' | 'football';

export default function GiftAnimation({ type = 'heart', size = 100 }: { type?: GiftType, size?: number }) {
  
  // Базовые настройки парения
  const floatAnimation = {
    y: [0, -10, 0],
    transition: { duration: 3.5, repeat: Infinity, ease: "easeInOut" as const }
  };

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      
      {/* ==========================================
          СЕРДЦЕ (Обновленное, более глянцевое)
          ========================================== */}
      {type === 'heart' && (
        <motion.div animate={floatAnimation} className="relative w-full h-full flex items-center justify-center">
          <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full" />
          <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 100 100" fill="none" className="relative z-10" style={{ filter: 'drop-shadow(0 15px 20px rgba(220, 38, 38, 0.5))' }}>
            <defs>
              <radialGradient id="heartMain" cx="30%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ff8a8a" />
                <stop offset="40%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </radialGradient>
              <linearGradient id="heartGloss" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="0.8" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M50 85 C50 85 12 52 12 30 C12 16 26 12 35 16 C44 20 50 30 50 30 C50 30 56 20 65 16 C74 12 88 16 88 30 C88 52 50 85 50 85Z" fill="url(#heartMain)" />
            <path d="M25 28 C30 20 40 20 45 25 C40 25 32 35 32 45 C28 40 22 35 25 28Z" fill="url(#heartGloss)" />
            <ellipse cx="72" cy="30" rx="5" ry="3" transform="rotate(-30 72 30)" fill="white" fillOpacity="0.4" />
          </svg>
        </motion.div>
      )}

      {/* ==========================================
          МАСКА
          ========================================== */}
      {type === 'mask' && (
        <motion.div animate={floatAnimation} className="relative w-full h-full flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 blur-xl rounded-full" />
          <svg width={size * 0.95} height={size * 0.95} viewBox="0 0 100 100" fill="none" className="relative z-10" style={{ filter: 'drop-shadow(0 15px 20px rgba(0, 0, 0, 0.7))' }}>
             <defs>
              <radialGradient id="faceGrad" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#ffffff" /><stop offset="80%" stopColor="#d1d5db" /><stop offset="100%" stopColor="#9ca3af" />
              </radialGradient>
            </defs>
             <path d="M50 2 C20 2 5 20 5 45 C5 55 15 60 15 60 L20 35 C20 15 35 5 50 5 C65 5 80 15 80 35 L85 60 C85 60 95 55 95 45 C95 20 80 2 50 2 Z" fill="#111" />
             <path d="M15 40 C15 20 30 10 50 10 C70 10 85 20 85 40 C85 65 75 90 50 95 C25 90 15 65 15 40 Z" fill="url(#faceGrad)" />
             <path d="M22 35 Q32 22 42 35" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" />
             <path d="M78 35 Q68 22 58 35" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" />
             <path d="M25 45 Q35 38 42 45 Q35 52 25 45 Z" fill="#222" /><path d="M75 45 Q65 38 58 45 Q65 52 75 45 Z" fill="#222" />
             <path d="M50 45 L46 60 Q50 63 54 60 Z" fill="#9ca3af" opacity="0.6" />
             <path d="M50 65 C45 65 30 55 15 60 C25 70 35 68 45 70 C48 71 50 75 50 75 C50 75 52 71 55 70 C65 68 75 70 85 60 C70 55 55 65 50 65 Z" fill="#111" />
             <path d="M45 75 L50 92 L55 75 Q50 78 45 75 Z" fill="#111" />
             {/* Румянец */}
             <ellipse cx="22" cy="55" rx="6" ry="4" fill="#ff9999" opacity="0.3" transform="rotate(-15 22 55)" />
             <ellipse cx="78" cy="55" rx="6" ry="4" fill="#ff9999" opacity="0.3" transform="rotate(15 78 55)" />
          </svg>
        </motion.div>
      )}

      {/* ==========================================
          КОРОНА
          ========================================== */}
      {type === 'crown' && (
        <motion.div animate={floatAnimation} className="relative w-full h-full flex items-center justify-center">
          <div className="absolute inset-0 bg-yellow-500/20 blur-xl rounded-full" />
          <svg width={size * 0.95} height={size * 0.95} viewBox="0 0 100 100" fill="none" className="relative z-10" style={{ filter: 'drop-shadow(0 15px 25px rgba(234, 179, 8, 0.5))' }}>
            <defs>
              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#fef08a" /><stop offset="40%" stopColor="#eab308" /><stop offset="100%" stopColor="#854d0e" /></linearGradient>
              <linearGradient id="diamondGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#ffffff" /><stop offset="50%" stopColor="#bae6fd" /><stop offset="100%" stopColor="#38bdf8" /></linearGradient>
            </defs>
            <path d="M15 70 L10 30 L30 50 L50 20 L70 50 L90 30 L85 70 Z" fill="url(#goldGrad)" stroke="#a16207" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M15 70 L85 70 L83 78 L17 78 Z" fill="url(#goldGrad)" stroke="#a16207" strokeWidth="1.5" />
            <polygon points="10,30 15,25 20,30 15,35" fill="url(#diamondGrad)" stroke="#fff" strokeWidth="1" />
            <polygon points="45,20 50,12 55,20 50,26" fill="url(#diamondGrad)" stroke="#fff" strokeWidth="1" />
            <polygon points="80,30 85,25 90,30 85,35" fill="url(#diamondGrad)" stroke="#fff" strokeWidth="1" />
            <circle cx="30" cy="58" r="4" fill="#ef4444" /><circle cx="70" cy="58" r="4" fill="#ef4444" />
            <polygon points="50,45 55,52 50,60 45,52" fill="#3b82f6" />
          </svg>
        </motion.div>
      )}

      {/* ==========================================
          🎙️ МИКРОФОН (Студийный, неоновый) 
          ========================================== */}
      {type === 'mic' && (
        <motion.div animate={{ y: [0, -6, 0], rotate: [-2, 2, -2] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="relative w-full h-full flex items-center justify-center">
           {/* Свечение позади */}
           <div className="absolute inset-0 bg-blue-500/30 blur-2xl rounded-full" />
           
           {/* Звуковые волны */}
           <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }} className="absolute w-3/4 h-3/4 rounded-full border border-blue-400" />
           <motion.div animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0, 0.3] }} transition={{ duration: 2, delay: 0.5, repeat: Infinity, ease: "easeOut" }} className="absolute w-3/4 h-3/4 rounded-full border border-purple-400" />

           <svg width={size * 0.7} height={size * 0.9} viewBox="0 0 100 100" fill="none" className="relative z-10" style={{ filter: 'drop-shadow(0 10px 15px rgba(59, 130, 246, 0.6))' }}>
             <defs>
               <linearGradient id="micMetal" x1="0%" y1="0%" x2="100%" y2="0%">
                 <stop offset="0%" stopColor="#cbd5e1" /><stop offset="30%" stopColor="#f8fafc" /><stop offset="70%" stopColor="#94a3b8" /><stop offset="100%" stopColor="#475569" />
               </linearGradient>
               <linearGradient id="micDark" x1="0%" y1="0%" x2="100%" y2="0%">
                 <stop offset="0%" stopColor="#1e293b" /><stop offset="100%" stopColor="#0f172a" />
               </linearGradient>
               <linearGradient id="neonRing" x1="0%" y1="0%" x2="100%" y2="100%">
                 <stop offset="0%" stopColor="#60a5fa" /><stop offset="100%" stopColor="#c084fc" />
               </linearGradient>
             </defs>
             
             {/* Держатель */}
             <path d="M45 60 L38 95 C38 98 42 100 50 100 C58 100 62 98 62 95 L55 60 Z" fill="url(#micMetal)" />
             <rect x="42" y="75" width="16" height="4" rx="2" fill="#1e293b" />
             
             {/* Основное тело микрофона */}
             <rect x="25" y="10" width="50" height="60" rx="25" fill="url(#micMetal)" />
             {/* Черная сетка */}
             <rect x="28" y="15" width="44" height="45" rx="20" fill="url(#micDark)" />
             
             {/* Текстура сетки */}
             <g opacity="0.4">
               <path d="M30 20 L70 20 M30 25 L70 25 M30 30 L70 30 M30 35 L70 35 M30 40 L70 40 M30 45 L70 45 M30 50 L70 50" stroke="#64748b" strokeWidth="1.5" />
               <path d="M35 15 L35 60 M40 15 L40 60 M45 15 L45 60 M50 15 L50 60 M55 15 L55 60 M60 15 L60 60 M65 15 L65 60" stroke="#64748b" strokeWidth="1.5" />
             </g>

             {/* Неоновое кольцо */}
             <rect x="28" y="15" width="44" height="45" rx="20" fill="none" stroke="url(#neonRing)" strokeWidth="2.5" />
             
             {/* Блик */}
             <path d="M35 20 Q40 18 45 20" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
           </svg>
        </motion.div>
      )}

      {/* ==========================================
          🎧 НАУШНИКИ (DJ, 3D) 
          ========================================== */}
      {type === 'headphones' && (
        <motion.div animate={{ y: [0, -8, 0], rotateZ: [-5, 5, -5] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="relative w-full h-full flex items-center justify-center">
           <div className="absolute inset-0 bg-purple-500/30 blur-2xl rounded-full" />
           
           <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 100 100" fill="none" className="relative z-10" style={{ filter: 'drop-shadow(0 15px 20px rgba(168, 85, 247, 0.5))' }}>
             <defs>
               <linearGradient id="hpBand" x1="0%" y1="0%" x2="100%" y2="0%">
                 <stop offset="0%" stopColor="#7e22ce" /><stop offset="50%" stopColor="#d8b4fe" /><stop offset="100%" stopColor="#7e22ce" />
               </linearGradient>
               <linearGradient id="hpCup" x1="0%" y1="0%" x2="100%" y2="100%">
                 <stop offset="0%" stopColor="#4c1d95" /><stop offset="100%" stopColor="#1e1b4b" />
               </linearGradient>
               <linearGradient id="hpGloss" x1="0%" y1="0%" x2="100%" y2="100%">
                 <stop offset="0%" stopColor="white" stopOpacity="0.6" /><stop offset="100%" stopColor="white" stopOpacity="0" />
               </linearGradient>
             </defs>
             
             {/* Дуга */}
             <path d="M10 60 C10 15 90 15 90 60" fill="none" stroke="url(#hpBand)" strokeWidth="12" strokeLinecap="round" />
             {/* Внутренняя тень дуги */}
             <path d="M16 55 C16 25 84 25 84 55" fill="none" stroke="#3b0764" strokeWidth="4" strokeLinecap="round" opacity="0.4" />
             
             {/* Левый амбушюр */}
             <rect x="0" y="50" width="25" height="45" rx="12" fill="url(#hpCup)" stroke="#a855f7" strokeWidth="2" />
             <rect x="2" y="52" width="8" height="30" rx="4" fill="url(#hpGloss)" />
             
             {/* Правый амбушюр */}
             <rect x="75" y="50" width="25" height="45" rx="12" fill="url(#hpCup)" stroke="#a855f7" strokeWidth="2" />
             <rect x="77" y="52" width="8" height="30" rx="4" fill="url(#hpGloss)" />
             
             {/* Подсветка на чашках */}
             <circle cx="12.5" cy="75" r="4" fill="#c084fc" opacity="0.8" />
             <circle cx="87.5" cy="75" r="4" fill="#c084fc" opacity="0.8" />
           </svg>
        </motion.div>
      )}

      {/* ==========================================
          ✨ СВЕТОВАЯ ПАЛОЧКА (Концертная) 
          ========================================== */}
      {type === 'lightstick' && (
        <motion.div 
          animate={{ rotate: [-15, 15, -15], y: [0, -5, 0] }} 
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} 
          className="relative w-full h-full flex items-center justify-center"
        >
           {/* Мощное свечение на фоне */}
           <motion.div 
             animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.3, 1] }} 
             transition={{ duration: 1.5, repeat: Infinity }} 
             className="absolute w-32 h-32 rounded-full bg-pink-500/40 blur-2xl" 
           />
           
           <svg width={size * 0.6} height={size * 0.9} viewBox="0 0 100 100" fill="none" className="relative z-10">
             <defs>
               <linearGradient id="stickHandle" x1="0%" y1="0%" x2="100%" y2="0%">
                 <stop offset="0%" stopColor="#111" /><stop offset="20%" stopColor="#444" /><stop offset="80%" stopColor="#222" /><stop offset="100%" stopColor="#000" />
               </linearGradient>
               <linearGradient id="stickGlow" x1="0%" y1="100%" x2="0%" y2="0%">
                 <stop offset="0%" stopColor="#f0abfc" /><stop offset="50%" stopColor="#d946ef" /><stop offset="100%" stopColor="#fdf4ff" />
               </linearGradient>
             </defs>
             
             {/* Ручка */}
             <rect x="40" y="50" width="20" height="45" rx="4" fill="url(#stickHandle)" />
             <rect x="42" y="55" width="16" height="2" fill="#555" opacity="0.5" />
             <rect x="42" y="65" width="16" height="2" fill="#555" opacity="0.5" />
             
             {/* Кнопка */}
             <circle cx="50" cy="75" r="3" fill="#f0abfc" />
             
             {/* Светящаяся сфера/палочка */}
             <path d="M30 50 L70 50 C75 30 70 5 50 0 C30 5 25 30 30 50 Z" fill="url(#stickGlow)" />
             
             {/* Внутренний стержень (яркий свет) */}
             <rect x="48" y="10" width="4" height="35" fill="white" opacity="0.8" filter="blur(1px)" />
             
             {/* Звезда на верхушке */}
             <motion.path 
               animate={{ opacity: [1, 0.5, 1], scale: [1, 1.2, 1] }} 
               transition={{ duration: 1, repeat: Infinity }}
               d="M50 -5 L53 2 L60 3 L54 7 L56 14 L50 10 L44 14 L46 7 L40 3 L47 2 Z" 
               fill="#ffffff" 
               style={{ filter: 'drop-shadow(0 0 5px #fff)' }} 
             />
             
             {/* Блик на ручке */}
             <rect x="42" y="52" width="2" height="40" fill="white" opacity="0.1" />
           </svg>

           {/* Парящие частицы */}
           {[...Array(3)].map((_, i) => (
             <motion.div
               key={i}
               animate={{ y: [-10, -40], opacity: [1, 0], scale: [0.5, 1] }}
               transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }}
               className="absolute w-1.5 h-1.5 bg-pink-300 rounded-full blur-[1px]"
               style={{ top: '30%', left: `${30 + i * 20}%` }}
             />
           ))}
        </motion.div>
      )}

      {/* ==========================================
          ⚽ ФУТБОЛЬНЫЙ МЯЧ (Настоящее 3D-вращение) 
          ========================================== */}
      {type === 'football' && (
        <div className="relative w-full h-full flex items-center justify-center" style={{ perspective: '1000px' }}>
          
          {/* Тень на полу */}
          <motion.div 
            animate={{ scale: [1, 0.8, 1], opacity: [0.3, 0.1, 0.3] }} 
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-1 w-12 h-3 bg-black/60 blur-md rounded-full"
          />

          <motion.div
            animate={{ 
              rotateY: 360,
              y: [0, -15, 0],
            }} 
            transition={{ 
              rotateY: { duration: 4, repeat: Infinity, ease: "linear" },
              y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
            className="relative w-full h-full flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg width={size * 0.85} height={size * 0.85} viewBox="0 0 100 100" fill="none" className="relative z-10" style={{ filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.5))' }}>
              <defs>
                {/* Градиент для сферы (освещение сверху слева) */}
                <radialGradient id="ballBase" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="50%" stopColor="#e5e7eb" />
                  <stop offset="100%" stopColor="#6b7280" />
                </radialGradient>
                {/* Градиент для черных пятен (блики) */}
                <linearGradient id="ballBlack" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#374151" />
                  <stop offset="100%" stopColor="#030712" />
                </linearGradient>
              </defs>

              {/* Основа */}
              <circle cx="50" cy="50" r="48" fill="url(#ballBase)" />

              {/* Центральный пятиугольник */}
              <polygon points="50,25 65,38 60,58 40,58 35,38" fill="url(#ballBlack)" stroke="#111" strokeWidth="1" />
              
              {/* Верхний пятиугольник */}
              <polygon points="20,20 35,10 45,20 38,30 25,30" fill="url(#ballBlack)" stroke="#111" strokeWidth="1" />
              
              {/* Правый пятиугольник */}
              <polygon points="80,20 90,35 80,45 70,38 75,25" fill="url(#ballBlack)" stroke="#111" strokeWidth="1" />
              
              {/* Левый пятиугольник */}
              <polygon points="10,50 25,45 30,60 20,70 10,65" fill="url(#ballBlack)" stroke="#111" strokeWidth="1" />
              
              {/* Правый нижний пятиугольник */}
              <polygon points="85,50 95,60 85,75 70,65 75,55" fill="url(#ballBlack)" stroke="#111" strokeWidth="1" />
              
              {/* Нижний пятиугольник */}
              <polygon points="40,75 60,75 70,90 50,98 30,90" fill="url(#ballBlack)" stroke="#111" strokeWidth="1" />

              {/* Линии швов */}
              <path d="M35 38 L20 20 M65 38 L80 20 M60 58 L85 50 M40 58 L30 60 M20 70 L30 90 M70 90 L85 75" stroke="#4b5563" strokeWidth="1.5" strokeLinecap="round" />

              {/* Глянцевый блик (стеклянный эффект) */}
              <ellipse cx="35" cy="25" rx="15" ry="8" transform="rotate(-45 35 25)" fill="white" opacity="0.4" filter="blur(2px)" />
              <circle cx="75" cy="70" r="4" fill="white" opacity="0.1" />
            </svg>
          </motion.div>
        </div>
      )}

    </div>
  );
              }
