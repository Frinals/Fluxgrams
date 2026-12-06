import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface WelcomeScreenProps {
  onFinish: () => void;
}

export default function WelcomeScreen({ onFinish }: WelcomeScreenProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Здравствуйте!",
      desc: "Вас приветствует команда Flux. Мы создали этот мессенджер, чтобы вы могли оставаться на связи с теми, кто вам дорог.",
      icon: (
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"></path>
          <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
          <line x1="9" y1="9" x2="9.01" y2="9"></line>
          <line x1="15" y1="9" x2="15.01" y2="9"></line>
        </svg>
      )
    },
    {
      title: "Общайтесь свободно",
      desc: "Личные чаты, группы, каналы и даже музыка. Всё, что нужно для общения, уже внутри приложения.",
      icon: (
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          <path d="M13 8H7"></path>
          <path d="M17 12H7"></path>
        </svg>
      )
    },
    {
      title: "Ваша безопасность",
      desc: "Мы позаботились о приватности. Настройки профиля, режим призрака и защищенные данные — всё под вашим контролем.",
      icon: (
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
          <path d="M9 12l2 2 4-4"></path>
        </svg>
      )
    }
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      onFinish();
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col relative overflow-hidden bg-black select-none">
      
      {/* АНИМИРОВАННЫЙ ФОН (Жидкое стекло) */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-purple-600/40 blur-[100px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/40 blur-[100px] animate-pulse delay-1000" />
      <div className="absolute top-[40%] left-[20%] w-[40%] h-[40%] rounded-full bg-pink-600/20 blur-[100px] animate-pulse delay-500" />

      {/* Шапка (Пропустить) */}
      <div className="relative z-10 w-full flex justify-end p-6">
        <button onClick={onFinish} className="text-white/50 text-sm font-medium hover:text-white transition-colors">
          Пропустить
        </button>
      </div>

      {/* Основной контент слайда */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-sm flex flex-col items-center"
          >
            {/* Карточка с иконкой (Стекло) */}
            <div className="w-full aspect-square max-h-[300px] rounded-[2.5rem] liquid-glass flex flex-col items-center justify-center p-8 mb-10 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
              <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mb-6 shadow-inner">
                {slides[currentSlide].icon}
              </div>
              <h2 className="text-3xl font-bold text-white text-center leading-tight">
                {slides[currentSlide].title}
              </h2>
            </div>

            {/* Текст описания */}
            <p className="text-center text-white/60 text-[15px] leading-relaxed px-4">
              {slides[currentSlide].desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Нижняя панель (Точки и кнопка) */}
      <div className="relative z-10 w-full p-8 pb-12 flex flex-col items-center gap-8">
        
        {/* Индикаторы (Точки) */}
        <div className="flex gap-2">
          {slides.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-2 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/30'}`}
            />
          ))}
        </div>

        {/* Кнопка */}
        <motion.button 
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
          className="w-full max-w-sm py-4 rounded-2xl font-bold text-black bg-white shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:bg-gray-100 transition-colors"
        >
          {currentSlide === slides.length - 1 ? 'Создать аккаунт' : 'Далее'}
        </motion.button>
      </div>
    </div>
  );
}
