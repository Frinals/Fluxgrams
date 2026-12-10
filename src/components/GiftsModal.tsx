import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, SendIcon } from '@/components/Icons';
import GiftAnimation, { GiftType } from './GiftAnimation';

// Типы категорий
type Category = 'classic' | 'premium';

// Данные о подарках (синхронизированы с твоим GiftAnimation)
const GIFTS_DATA = [
  // Классика
  { id: 'heart', category: 'classic', label: 'Сердце', price: 8, currency: '🍃', desc: 'Классика' },
  { id: 'mask', category: 'classic', label: 'Маска', price: 30, currency: '🍃', desc: 'Анонимность' },
  { id: 'crown', category: 'classic', label: 'Корона', price: 60, currency: '🍃', desc: 'Статус' },
  // Премиум
  { id: 'headphones', category: 'premium', label: 'Наушники', price: 0.06, currency: 'FLC', desc: 'DJ Set' },
  { id: 'mic', category: 'premium', label: 'Микрофон', price: 0.5, currency: 'FLC', desc: 'Студия' },
  { id: 'lightstick', category: 'premium', label: 'Лайтстик', price: 1.0, currency: 'FLC', desc: 'Концерт' },
  { id: 'football', category: 'premium', label: 'Мяч', price: 1.3, currency: 'FLC', desc: 'Спорт' },
] as const;

interface GiftsModalProps {
  onClose: () => void;
  onSendGift: (giftId: GiftType, price: number, message: string) => void;
  userBalanceLeaves: number; // Баланс листиков для проверки
  userBalanceFLC?: number;   // Баланс FLC (если есть)
}

export default function GiftsModal({ onClose, onSendGift, userBalanceLeaves = 0 }: GiftsModalProps) {
  const [activeTab, setActiveTab] = useState<Category>('classic');
  const [selectedGift, setSelectedGift] = useState<typeof GIFTS_DATA[number] | null>(null);
  const [message, setMessage] = useState('');

  const filteredGifts = GIFTS_DATA.filter(g => g.category === activeTab);

  const handleSend = () => {
    if (!selectedGift) return;
    // Проверка баланса (упрощенная, конвертируем FLC в листики для проверки)
    const priceInLeaves = selectedGift.currency === 'FLC' ? selectedGift.price * 100 : selectedGift.price;
    if (userBalanceLeaves < priceInLeaves) {
      alert('Недостаточно средств!');
      return;
    }
    onSendGift(selectedGift.id as GiftType, priceInLeaves, message);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[99999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full max-w-lg bg-[#0f0f11] sm:rounded-3xl rounded-t-3xl border-t sm:border border-white/10 flex flex-col max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ШАПКА */}
        <div className="flex items-center justify-between p-4 border-b border-white/5 bg-[#0f0f11]/90 backdrop-blur-xl sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Магазин подарков</h2>
            <p className="text-xs text-gray-400 mt-1">Твой баланс: <span className="text-green-400 font-bold">{userBalanceLeaves} 🍃</span></p>
          </div>
          <button onClick={onClose} className="p-2.5 rounded-full bg-white/5 text-gray-400 hover:text-white active:scale-90 transition-all">
            <XIcon size={20} />
          </button>
        </div>

        {/* ВКЛАДКИ */}
        <div className="flex p-2 gap-2 border-b border-white/5">
          {(['classic', 'premium'] as Category[]).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setSelectedGift(null); }}
              className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 ${
                activeTab === tab
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-gray-200'
              }`}
            >
              {tab === 'classic' ? 'Базовые' : 'Премиум'}
            </button>
          ))}
        </div>

        {/* СЕТКА ПОДАРКОВ */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-3">
            <AnimatePresence mode="popLayout">
              {filteredGifts.map((gift) => {
                const isSelected = selectedGift?.id === gift.id;
                return (
                  <motion.div
                    key={gift.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => setSelectedGift(gift)}
                    className={`relative p-4 rounded-2xl cursor-pointer flex flex-col items-center justify-between transition-all duration-300 border-2 overflow-hidden ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/20'
                        : 'border-white/5 bg-[#1a1a1c] hover:border-white/20'
                    }`}
                  >
                    {/* Фоновое свечение при выборе */}
                    {isSelected && (
                      <motion.div
                        layoutId="glow"
                        className="absolute inset-0 bg-blue-500/20 blur-2xl"
                      />
                    )}

                    <div className="relative z-10 w-24 h-24 flex items-center justify-center mb-2">
                      <GiftAnimation type={gift.id as GiftType} size={80} />
                    </div>

                    <div className="relative z-10 text-center w-full">
                      <p className="font-bold text-[15px] text-white">{gift.label}</p>
                      <p className="text-[11px] text-gray-400 mb-2">{gift.desc}</p>
                      
                      <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        gift.currency === 'FLC' ? 'bg-purple-500/20 text-purple-300' : 'bg-green-500/20 text-green-300'
                      }`}>
                        {gift.price} {gift.currency}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* НИЖНЯЯ ПАНЕЛЬ ОТПРАВКИ */}
        <AnimatePresence>
          {selectedGift && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="p-4 bg-[#1a1a1c] border-t border-white/10 sticky bottom-0"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <GiftAnimation type={selectedGift.id as GiftType} size={30} />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-white font-bold">Выбран: {selectedGift.label}</p>
                  <p className="text-xs text-gray-400">Стоимость: {selectedGift.price} {selectedGift.currency}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Добавить пожелание..."
                  className="flex-1 bg-black/30 text-white px-4 py-3 rounded-xl outline-none text-sm border border-white/10 focus:border-blue-500 transition-colors"
                />
                <button
                  onClick={handleSend}
                  className="p-3 bg-blue-500 rounded-xl text-white shadow-lg shadow-blue-500/30 active:scale-95 transition-transform flex-shrink-0"
                >
                  <SendIcon size={20} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </motion.div>
  );
}
