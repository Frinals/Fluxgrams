import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TermsScreenProps {
  onAccept?: () => void;  // Для первого входа
  onClose?: () => void;   // Для закрытия из настроек
  isModal?: boolean;      // Режим чтения
}

export default function TermsScreen({ onAccept, onClose, isModal = false }: TermsScreenProps) {
  const [isChecked, setIsChecked] = useState(false);
  // Если это режим из настроек, сразу открываем текст
  const [showModal, setShowModal] = useState(isModal); 

  const handleAccept = () => {
    if (!isChecked && !isModal) return;
    localStorage.setItem('flux_terms_accepted', 'true');
    if (onAccept) onAccept();
  };

  // Если это режим из настроек, рендерим только всплывающее окно
  if (isModal) {
    return (
      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={onClose}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-2xl bg-[#1a1a1a] border border-white/10 rounded-3xl overflow-hidden flex flex-col max-h-[85vh]"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#1a1a1a] sticky top-0 z-10">
                <h2 className="text-xl font-bold text-white">Правила и Соглашение</h2>
                <button onClick={onClose} className="p-2 bg-white/5 rounded-full text-white hover:bg-white/10">✖</button>
              </div>
              <div className="p-6 overflow-y-auto text-gray-300 text-sm space-y-4 leading-relaxed">
                <TermsContent />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // Полноэкранный режим (Первый вход)
  return (
    <div className="h-[100dvh] w-full flex flex-col items-center justify-center p-6 relative overflow-hidden" style={{ background: 'var(--app-bg)' }}>
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>

      <div className="z-10 w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/30">
          <span className="text-white text-3xl font-bold">F</span>
        </div>

        <h1 className="text-2xl font-bold text-white mb-2">Добро пожаловать в Flux</h1>
        <p className="text-gray-400 text-sm mb-8">
          Прежде чем начать общение, пожалуйста, ознакомьтесь с правилами и условиями использования нашего приложения.
        </p>

        <button 
          onClick={() => setShowModal(true)}
          className="text-blue-400 font-medium underline mb-6 hover:text-blue-300 transition-colors"
        >
          Читать полные правила и соглашение
        </button>

        <label className="flex items-start gap-3 cursor-pointer mb-8 text-left">
          <input 
            type="checkbox" 
            checked={isChecked}
            onChange={(e) => setIsChecked(e.target.checked)}
            className="mt-1 w-5 h-5 rounded border-gray-600 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-900 bg-gray-800"
          />
          <span className="text-sm text-gray-300 select-none">
            Я прочитал(а) и полностью согласен(на) с условиями использования и политикой конфиденциальности.
          </span>
        </label>

        <button 
          onClick={handleAccept}
          disabled={!isChecked}
          className="w-full py-4 rounded-xl font-bold text-white bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all"
        >
          Принять и продолжить
        </button>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[999999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-2xl bg-[#1a1a1a] border border-white/10 rounded-3xl overflow-hidden flex flex-col max-h-[85vh]"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#1a1a1a] sticky top-0 z-10">
                <h2 className="text-xl font-bold text-white">Правила и Соглашение</h2>
                <button onClick={() => setShowModal(false)} className="p-2 bg-white/5 rounded-full text-white hover:bg-white/10">✖</button>
              </div>
              <div className="p-6 overflow-y-auto text-gray-300 text-sm space-y-4 leading-relaxed">
                <TermsContent />
              </div>
              <div className="p-4 border-t border-white/10 bg-[#1a1a1a]">
                <button 
                  onClick={() => { setIsChecked(true); setShowModal(false); }} 
                  className="w-full py-3 rounded-xl font-bold text-white bg-white/10 hover:bg-white/20 transition-colors"
                >
                  Я прочитал и согласен
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Выносим текст отдельно, чтобы не дублировать
function TermsContent() {
  return (
    <>
      <h3 className="text-white font-bold text-lg">1. Общие положения</h3>
      <p>Используя приложение Flux, вы соглашаетесь с настоящими Правилами. Приложение предоставляется «как есть». Мы оставляем за собой право обновлять функционал и вносить изменения в работу сервиса.</p>
      
      <h3 className="text-white font-bold text-lg">2. Конфиденциальность и Шифрование</h3>
      <p>Мы используем сквозное шифрование (E2EE) для личных сообщений. Это значит, что ключи находятся только на ваших устройствах. Мы не можем прочитать ваши сообщения, но вы несете ответственность за сохранность вашего устройства и доступа к аккаунту.</p>
      
      <h3 className="text-white font-bold text-lg">3. Внутренняя валюта (Листики и Flux Coin)</h3>
      <p>Листики и Flux Coin являются внутренними виртуальными единицами учета, предназначенными исключительно для использования внутри приложения (покупка подарков, бустов и т.д.). <strong>Они не являются денежными средствами или электронными деньгами. Вывод внутренней валюты в фиат (рубли, доллары) невозможен.</strong></p>
      
      <h3 className="text-white font-bold text-lg">4. Запрещенный контент</h3>
      <p>Запрещается использовать приложение для распространения незаконного контента, спама, экстремизма, порнографии, а также для мошенничества и попыток взлома системы. Аккаунты, нарушающие эти правила, будут заблокированы без возможности восстановления баланса.</p>
      
      <h3 className="text-white font-bold text-lg">5. Ответственность</h3>
      <p>Администрация Flux не несет ответственности за перебои в работе связи, действия операторов или провайдеров. Пользователь самостоятельно несет ответственность за свои действия в сети.</p>
      
      <p className="text-xs text-gray-500 mt-8">Дата последнего обновления: 10 Декабря 2026 г.</p>
    </>
  );
}
