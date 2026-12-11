import { motion, AnimatePresence } from 'framer-motion';
import { CSSProperties } from 'react';

export type GiftType = 'heart' | 'mask' | 'crown' | 'mic' | 'headphones' | 'lightstick' | 'football';

interface GiftProps {
  type?: GiftType;
  size?: number;
  isStatic?: boolean;
}

export default function GiftAnimation({ type = 'heart', size = 100, isStatic = false }: GiftProps) {
  
  // ==========================================
  // БАЗОВЫЕ АНИМАЦИИ
  // ==========================================
  const floatAnimation = isStatic 
    ? {} 
    : { 
        y: [0, -10, 0], 
        transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const } 
      };

  const pulseAnimation = isStatic 
    ? {} 
    : { 
        scale: [1, 1.15, 1], 
        opacity: [0.4, 0.8, 0.4], 
        transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const } 
      };

  const spinAnimation = isStatic 
    ? {} 
    : { 
        rotate: 360, 
        transition: { duration: 8, repeat: Infinity, ease: "linear" as const } 
      };

  const spin3DAnimation = isStatic 
    ? {} 
    : { 
        rotateY: 360, 
        transition: { duration: 4, repeat: Infinity, ease: "linear" as const } 
      };

  const shakeAnimation = isStatic 
    ? {} 
    : { 
        rotate: [-5, 5, -5], 
        y: [0, -5, 0], 
        transition: { duration: 3, repeat: Infinity, ease: "easeInOut" as const } 
      };

  // ==========================================
  // ЧАСТИЦЫ (Искры, ноты, магия)
  // ==========================================
  const ParticleSystem = ({ color, count = 5, shape = 'circle' }: { color: string, count?: number, shape?: 'circle' | 'star' }) => {
    if (isStatic) return null;
    
    return (
      <>
        {[...Array(count)].map((_, i) => {
          const randomDelay = Math.random() * 2;
          const randomX = (Math.random() - 0.5) * size * 0.8;
          const randomY = -size * 0.4 - Math.random() * size * 0.4;
          const randomScale = 0.5 + Math.random() * 0.5;
          
          const particleStyle: CSSProperties = {
            position: 'absolute',
            width: size * 0.05,
            height: size * 0.05,
            backgroundColor: color,
            borderRadius: shape === 'circle' ? '50%' : '0%',
            boxShadow: `0 0 ${size * 0.1}px ${color}`,
            top: '60%',
            left: '50%',
            zIndex: 20,
            clipPath: shape === 'star' ? 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' : 'none'
          };

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
              animate={{ 
                opacity: [0, 1, 0], 
                scale: [0, randomScale, 0],
                x: [0, randomX],
                y: [0, randomY],
                rotate: [0, Math.random() * 360]
              }}
              transition={{ 
                duration: 1.5 + Math.random(), 
                repeat: Infinity, 
                delay: randomDelay,
                ease: "easeOut"
              }}
              style={particleStyle}
            />
          );
        })}
      </>
    );
  };

  // ==========================================
  // КОНТЕЙНЕР
  // ==========================================
  const containerStyle: CSSProperties = {
    width: size, 
    height: size, 
    position: 'relative',
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    perspective: '1200px', 
    transformStyle: 'preserve-3d',
    overflow: 'visible'
  };

  return (
    <div style={containerStyle}>
      
      {/* =========================================================================
          ❤️ СЕРДЦЕ (Глянцевое, объемное)
          ========================================================================= */}
      {type === 'heart' && (
        <motion.div animate={floatAnimation} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          
          {/* Фоновое свечение */}
          <motion.div 
            animate={pulseAnimation} 
            style={{ 
              position: 'absolute', inset: 0, 
              background: 'radial-gradient(circle, rgba(239,68,68,0.6) 0%, transparent 70%)', 
              filter: 'blur(15px)', borderRadius: '50%', zIndex: 0 
            }} 
          />
          
          <ParticleSystem color="#ff8a8a" count={6} />

          {/* Само сердце */}
          <div style={{
            width: size * 0.6,
            height: size * 0.6,
            transform: 'rotate(-45deg)',
            marginTop: size * 0.1,
            position: 'relative',
            zIndex: 10
          }}>
            
            {/* Левая половина (скругленная) */}
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ef4444 40%, #991b1b 100%)',
              borderRadius: '50% 50% 0 50%',
              left: '-50%',
              top: 0,
              boxShadow: 'inset -10px -10px 20px rgba(0,0,0,0.5), inset 5px 5px 15px rgba(255,255,255,0.4), 0 15px 30px rgba(220,38,38,0.6)'
            }}>
              {/* Глянцевый блик */}
              <div style={{
                position: 'absolute',
                width: '60%',
                height: '40%',
                background: 'radial-gradient(ellipse at top left, rgba(255,255,255,0.9) 0%, transparent 70%)',
                borderRadius: '50%',
                top: '15%',
                left: '15%',
                transform: 'rotate(-20deg)'
              }} />
            </div>

            {/* Правая половина */}
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: 'linear-gradient(225deg, #ff6b6b 0%, #ef4444 40%, #991b1b 100%)',
              borderRadius: '50% 50% 50% 0',
              left: 0,
              top: '-50%',
              boxShadow: 'inset 10px -10px 20px rgba(0,0,0,0.5), inset -5px 5px 15px rgba(255,255,255,0.2)'
            }} />

            {/* Нижний квадрат для заострения */}
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, #ef4444 50%, #991b1b 50%)',
              left: '-50%',
              top: '-50%',
              zIndex: -1,
              boxShadow: 'inset -5px -5px 15px rgba(0,0,0,0.5)'
            }} />
            
          </div>
        </motion.div>
      )}

      {/* =========================================================================
          🎭 МАСКА АНОНИМУСА (3D, из CSS фигур)
          ========================================================================= */}
      {type === 'mask' && (
        <motion.div animate={shakeAnimation} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(168,85,247,0.3) 0%, transparent 70%)', filter: 'blur(20px)' }} />
          
          <div style={{ width: size * 0.8, height: size * 0.9, position: 'relative', zIndex: 10 }}>
            
            {/* Волосы (Задний фон) */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: '10%',
              width: '80%',
              height: '50%',
              background: 'linear-gradient(to bottom, #111827, #000000)',
              borderRadius: '50% 50% 20% 20%',
              boxShadow: 'inset 0 10px 20px rgba(255,255,255,0.1)'
            }} />

            {/* Лицо (Основа) */}
            <div style={{
              position: 'absolute',
              top: '10%',
              left: '5%',
              width: '90%',
              height: '85%',
              background: 'linear-gradient(135deg, #ffffff 0%, #e5e7eb 50%, #9ca3af 100%)',
              borderRadius: '50% 50% 45% 45%',
              boxShadow: 'inset -10px -10px 20px rgba(0,0,0,0.3), inset 5px 5px 15px rgba(255,255,255,0.8), 0 15px 25px rgba(0,0,0,0.5)'
            }}>
              
              {/* Брови */}
              <div style={{ position: 'absolute', top: '35%', left: '20%', width: '20%', height: '6%', background: '#111', borderRadius: '10px', transform: 'rotate(-15deg)' }} />
              <div style={{ position: 'absolute', top: '35%', right: '20%', width: '20%', height: '6%', background: '#111', borderRadius: '10px', transform: 'rotate(15deg)' }} />
              
              {/* Глаза */}
              <div style={{ position: 'absolute', top: '45%', left: '25%', width: '15%', height: '10%', background: '#111', borderRadius: '50%', transform: 'rotate(-10deg)' }}>
                <div style={{ position: 'absolute', top: '20%', left: '20%', width: '30%', height: '30%', background: '#fff', borderRadius: '50%', opacity: 0.8 }} />
              </div>
              <div style={{ position: 'absolute', top: '45%', right: '25%', width: '15%', height: '10%', background: '#111', borderRadius: '50%', transform: 'rotate(10deg)' }}>
                <div style={{ position: 'absolute', top: '20%', right: '20%', width: '30%', height: '30%', background: '#fff', borderRadius: '50%', opacity: 0.8 }} />
              </div>

              {/* Нос */}
              <div style={{ position: 'absolute', top: '50%', left: '45%', width: '10%', height: '15%', background: 'linear-gradient(to bottom, #d1d5db, #9ca3af)', borderRadius: '50%', opacity: 0.6 }} />

              {/* Усы и борода */}
              <div style={{ position: 'absolute', bottom: '25%', left: '10%', width: '80%', height: '20%', background: '#111', borderRadius: '50% 50% 10% 10%', transform: 'scaleY(0.6)', boxShadow: 'inset 0 -5px 10px rgba(255,255,255,0.1)' }} />
              
              {/* Бородка */}
              <div style={{ position: 'absolute', bottom: '10%', left: '40%', width: '20%', height: '15%', background: '#111', clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />

              {/* Румянец */}
              <div style={{ position: 'absolute', top: '55%', left: '10%', width: '15%', height: '10%', background: 'rgba(255,153,153,0.4)', borderRadius: '50%', filter: 'blur(4px)' }} />
              <div style={{ position: 'absolute', top: '55%', right: '10%', width: '15%', height: '10%', background: 'rgba(255,153,153,0.4)', borderRadius: '50%', filter: 'blur(4px)' }} />

            </div>
          </div>
        </motion.div>
      )}

      {/* =========================================================================
          👑 КОРОНА (Золото, драгоценности)
          ========================================================================= */}
      {type === 'crown' && (
        <motion.div animate={floatAnimation} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          
          <motion.div animate={pulseAnimation} style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(234,179,8,0.6) 0%, transparent 70%)', filter: 'blur(20px)' }} />
          <ParticleSystem color="#fde047" count={8} shape="star" />

          <div style={{ width: size * 0.8, height: size * 0.7, position: 'relative', zIndex: 10, marginTop: size * 0.15 }}>
            
            {/* Зубцы короны */}
            <div style={{ position: 'absolute', bottom: '30%', left: '0%', width: '33%', height: '70%', background: 'linear-gradient(to top right, #fbbf24 50%, transparent 50%)', zIndex: 1, filter: 'drop-shadow(0 -5px 5px rgba(0,0,0,0.3))' }} />
            <div style={{ position: 'absolute', bottom: '30%', left: '33.5%', width: '33%', height: '100%', background: 'linear-gradient(to top, #fbbf24 50%, transparent 50%)', zIndex: 1, filter: 'drop-shadow(0 -5px 5px rgba(0,0,0,0.3))' }} />
            <div style={{ position: 'absolute', bottom: '30%', right: '0%', width: '33%', height: '70%', background: 'linear-gradient(to top left, #fbbf24 50%, transparent 50%)', zIndex: 1, filter: 'drop-shadow(0 -5px 5px rgba(0,0,0,0.3))' }} />

            {/* Основа короны */}
            <div style={{ position: 'absolute', bottom: 0, width: '100%', height: '40%', background: 'linear-gradient(to bottom, #fde047 0%, #eab308 50%, #a16207 100%)', borderRadius: '5px 5px 15px 15px', zIndex: 2, boxShadow: 'inset 0 5px 10px rgba(255,255,255,0.6), 0 15px 25px rgba(0,0,0,0.5)' }}>
              
              {/* Рубины */}
              <div style={{ position: 'absolute', top: '20%', left: '20%', width: '15%', height: '60%', background: 'radial-gradient(circle at 30% 30%, #ff8a8a, #b91c1c)', borderRadius: '50%', boxShadow: 'inset -2px -2px 5px rgba(0,0,0,0.8), 0 0 10px rgba(239,68,68,0.5)' }} />
              <div style={{ position: 'absolute', top: '20%', right: '20%', width: '15%', height: '60%', background: 'radial-gradient(circle at 30% 30%, #ff8a8a, #b91c1c)', borderRadius: '50%', boxShadow: 'inset -2px -2px 5px rgba(0,0,0,0.8), 0 0 10px rgba(239,68,68,0.5)' }} />
              
              {/* Сапфир */}
              <div style={{ position: 'absolute', top: '-30%', left: '38%', width: '24%', height: '120%', background: 'radial-gradient(circle at 30% 30%, #93c5fd, #1d4ed8)', transform: 'rotate(45deg)', boxShadow: 'inset -2px -2px 5px rgba(0,0,0,0.8), 0 0 15px rgba(59,130,246,0.6)' }} />

              {/* Алмазы на зубцах */}
              <div style={{ position: 'absolute', bottom: '250%', left: '46%', width: '12%', height: '40%', background: 'radial-gradient(circle at 30% 30%, #ffffff, #38bdf8)', transform: 'rotate(45deg)', boxShadow: '0 0 10px #fff' }} />
            </div>
          </div>
        </motion.div>
      )}

      {/* =========================================================================
          🎙️ МИКРОФОН (Металл, сетка, неон)
          ========================================================================= */}
      {type === 'mic' && (
        <motion.div animate={shakeAnimation} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(59,130,246,0.4) 0%, transparent 70%)', filter: 'blur(20px)' }} />
          
          {/* Звуковые волны */}
          {!isStatic && (
            <>
              <motion.div animate={{ scale: [1, 1.6], opacity: [0.6, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', border: '2px solid rgba(96,165,250,0.6)' }} />
              <motion.div animate={{ scale: [1, 1.8], opacity: [0.4, 0] }} transition={{ duration: 2, delay: 0.4, repeat: Infinity }} style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', border: '2px solid rgba(168,85,247,0.4)' }} />
              <motion.div animate={{ scale: [1, 2.0], opacity: [0.2, 0] }} transition={{ duration: 2, delay: 0.8, repeat: Infinity }} style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', border: '2px solid rgba(96,165,250,0.2)' }} />
            </>
          )}

          <div style={{ width: size * 0.5, height: size * 0.85, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
            
            {/* Верхняя часть микрофона (Голова) */}
            <div style={{
              width: '100%', height: '65%',
              background: 'linear-gradient(90deg, #475569 0%, #cbd5e1 20%, #f8fafc 50%, #94a3b8 80%, #334155 100%)',
              borderRadius: '50px', position: 'relative', overflow: 'hidden',
              boxShadow: '0 15px 25px rgba(0,0,0,0.6), inset 0 0 20px rgba(255,255,255,0.6)'
            }}>
              {/* Темная сетка */}
              <div style={{
                position: 'absolute', inset: '6px', borderRadius: '45px',
                background: 'repeating-linear-gradient(45deg, #0f172a, #0f172a 2px, transparent 2px, transparent 4px), repeating-linear-gradient(-45deg, #0f172a, #0f172a 2px, transparent 2px, transparent 4px)',
                boxShadow: 'inset 0 0 15px rgba(0,0,0,0.9)'
              }} />
              
              {/* Неоновое кольцо */}
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50px', border: '2px solid rgba(96,165,250,0.7)', boxShadow: '0 0 15px rgba(96,165,250,0.5)' }} />
              
              {/* Глянцевый блик */}
              <div style={{ position: 'absolute', top: '10%', left: '15%', width: '15%', height: '60%', background: 'white', borderRadius: '50%', filter: 'blur(3px)', opacity: 0.5 }} />
            </div>
            
            {/* Нижняя часть (Держатель) */}
            <div style={{
              width: '45%', height: '35%',
              background: 'linear-gradient(90deg, #0f172a 0%, #334155 50%, #0f172a 100%)',
              borderRadius: '0 0 15px 15px', marginTop: '-5px',
              boxShadow: '0 10px 15px rgba(0,0,0,0.6)'
            }}>
              {/* Полоски на держателе */}
              <div style={{ width: '100%', height: '4px', background: '#1e293b', marginTop: '20%' }} />
              <div style={{ width: '100%', height: '4px', background: '#1e293b', marginTop: '15%' }} />
            </div>
          </div>
        </motion.div>
      )}

      {/* =========================================================================
          🎧 НАУШНИКИ (DJ, неон)
          ========================================================================= */}
      {type === 'headphones' && (
        <motion.div animate={shakeAnimation} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%)', filter: 'blur(20px)' }} />
          <ParticleSystem color="#c084fc" count={4} />

          <div style={{ width: size * 0.85, height: size * 0.85, position: 'relative', zIndex: 10 }}>
            
            {/* Дуга (Внешняя) */}
            <div style={{
              position: 'absolute', top: 0, left: '10%', width: '80%', height: '80%',
              border: '12px solid transparent', borderTopColor: '#a855f7', borderLeftColor: '#a855f7', borderRightColor: '#a855f7',
              borderRadius: '50% 50% 0 0', boxShadow: '0 -10px 20px rgba(168,85,247,0.6)', zIndex: 1
            }} />
            
            {/* Дуга (Внутренняя тень) */}
            <div style={{
              position: 'absolute', top: '6px', left: '13%', width: '74%', height: '75%',
              border: '4px solid transparent', borderTopColor: '#4c1d95', borderLeftColor: '#4c1d95', borderRightColor: '#4c1d95',
              borderRadius: '50% 50% 0 0', zIndex: 2
            }} />

            {/* Левый амбушюр */}
            <div style={{
              position: 'absolute', bottom: '5%', left: 0, width: '32%', height: '50%',
              background: 'linear-gradient(135deg, #3b0764 0%, #000000 100%)',
              borderRadius: '20px', zIndex: 3,
              boxShadow: 'inset 8px 8px 15px rgba(255,255,255,0.1), inset -5px -5px 15px rgba(0,0,0,0.8), 0 15px 25px rgba(0,0,0,0.7)'
            }}>
               {/* Неоновая полоска */}
               <div style={{ position: 'absolute', top: '15%', right: '10%', width: '12%', height: '70%', background: '#d8b4fe', borderRadius: '10px', boxShadow: '0 0 15px #d8b4fe' }} />
            </div>

            {/* Правый амбушюр */}
            <div style={{
              position: 'absolute', bottom: '5%', right: 0, width: '32%', height: '50%',
              background: 'linear-gradient(225deg, #3b0764 0%, #000000 100%)',
              borderRadius: '20px', zIndex: 3,
              boxShadow: 'inset -8px 8px 15px rgba(255,255,255,0.1), inset 5px -5px 15px rgba(0,0,0,0.8), 0 15px 25px rgba(0,0,0,0.7)'
            }}>
               <div style={{ position: 'absolute', top: '15%', left: '10%', width: '12%', height: '70%', background: '#d8b4fe', borderRadius: '10px', boxShadow: '0 0 15px #d8b4fe' }} />
            </div>
          </div>
        </motion.div>
      )}

      {/* =========================================================================
          ✨ СВЕТОВАЯ ПАЛОЧКА (Магия)
          ========================================================================= */}
      {type === 'lightstick' && (
        <motion.div animate={shakeAnimation} style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          
          <motion.div animate={pulseAnimation} style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, rgba(236,72,153,0.5) 0%, transparent 70%)', filter: 'blur(25px)' }} />
          <ParticleSystem color="#f9a8d4" count={8} shape="star" />

          <div style={{ width: size * 0.4, height: size * 0.95, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
            
            {/* Ручка */}
            <div style={{
              width: '60%', height: '40%', marginTop: '60%',
              background: 'linear-gradient(90deg, #000 0%, #333 50%, #000 100%)',
              borderRadius: '5px', zIndex: 2,
              boxShadow: '0 10px 20px rgba(0,0,0,0.6)'
            }}>
              <div style={{ width: '100%', height: '5px', background: '#ec4899', marginTop: '20%', boxShadow: '0 0 15px #ec4899' }} />
              <div style={{ width: '80%', height: '2px', background: '#444', margin: '10% auto 0 auto' }} />
            </div>

            {/* Светящаяся часть */}
            <div style={{
              position: 'absolute', top: '5%', width: '100%', height: '60%',
              background: 'linear-gradient(to top, #ec4899 0%, #fbcfe8 50%, #ffffff 100%)',
              borderRadius: '50px 50px 15px 15px', zIndex: 1,
              boxShadow: 'inset 0 -15px 25px rgba(0,0,0,0.4), 0 0 40px rgba(236,72,153,0.8)'
            }}>
              {/* Внутренний стержень */}
              <div style={{ position: 'absolute', left: '45%', top: '10%', width: '10%', height: '80%', background: '#ffffff', borderRadius: '10px', filter: 'blur(1px)', opacity: 0.9 }} />
              
              {/* Звезда на конце */}
              <div style={{
                position: 'absolute', top: '-15%', left: '50%', transform: 'translateX(-50%)',
                width: '30%', height: '30%', background: '#ffffff',
                clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
                filter: 'drop-shadow(0 0 15px #fff)'
              }} />
            </div>
          </div>
        </motion.div>
      )}

      {/* =========================================================================
          ⚽ ФУТБОЛЬНЫЙ МЯЧ (3D Вращение)
          ========================================================================= */}
      {type === 'football' && (
        <div style={{ width: size, height: size, position: 'relative', perspective: '1000px' }}>
          
          <motion.div 
            animate={{ y: [0, -10, 0] }} 
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            style={{ 
              position: 'absolute', bottom: '-5%', left: '50%', transform: 'translateX(-50%)',
              width: '60%', height: '10%', background: 'rgba(0,0,0,0.6)', filter: 'blur(8px)', borderRadius: '50%' 
            }} 
          />

          <motion.div 
            animate={spin3DAnimation} 
            style={{ width: '100%', height: '100%', transformStyle: 'preserve-3d', position: 'relative', zIndex: 10 }}
          >
             <div style={{
               width: '100%', height: '100%', borderRadius: '50%',
               background: 'radial-gradient(circle at 30% 30%, #ffffff 0%, #d1d5db 40%, #6b7280 80%, #1f2937 100%)',
               boxShadow: 'inset -20px -20px 40px rgba(0,0,0,0.7), 0 20px 30px rgba(0,0,0,0.6)',
               position: 'relative', overflow: 'hidden'
             }}>
               
               {/* Черные пятна (Пятиугольники) */}
               <div style={{ position: 'absolute', top: '25%', left: '40%', width: '25%', height: '25%', background: 'radial-gradient(circle at 30% 30%, #4b5563, #000)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)', filter: 'drop-shadow(0 5px 5px rgba(0,0,0,0.6))' }} />
               <div style={{ position: 'absolute', top: '-5%', left: '-5%', width: '30%', height: '30%', background: 'radial-gradient(circle at 30% 30%, #4b5563, #000)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
               <div style={{ position: 'absolute', bottom: '-5%', right: '-5%', width: '30%', height: '30%', background: 'radial-gradient(circle at 30% 30%, #4b5563, #000)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
               <div style={{ position: 'absolute', bottom: '10%', left: '0%', width: '25%', height: '25%', background: 'radial-gradient(circle at 30% 30%, #4b5563, #000)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
               <div style={{ position: 'absolute', top: '10%', right: '0%', width: '25%', height: '25%', background: 'radial-gradient(circle at 30% 30%, #4b5563, #000)', clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' }} />
               
               {/* Глянцевый блик */}
               <div style={{ position: 'absolute', top: '10%', left: '15%', width: '40%', height: '25%', background: 'radial-gradient(ellipse at top left, rgba(255,255,255,0.9) 0%, transparent 60%)', transform: 'rotate(-45deg)', filter: 'blur(2px)' }} />
             </div>
          </motion.div>
        </div>
      )}

    </div>
  );
              }
