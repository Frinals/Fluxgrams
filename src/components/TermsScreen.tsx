import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { XIcon, EditIcon, VerifiedIcon } from '@/components/Icons';

interface TermsScreenProps {
  onAccept?: () => void;
  onClose?: () => void;
  isModal?: boolean;
}

export default function TermsScreen({ onAccept, onClose, isModal = false }: TermsScreenProps) {
  const { profile } = useAuth();
  
  const [termsText, setTermsText] = useState('Загрузка...');
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  const [showModal, setShowModal] = useState(isModal);
  const [isChecked, setIsChecked] = useState(false);

  const isAdmin = profile?.is_admin;

  // Загружаем текст правил из БД
  useEffect(() => {
    const fetchTerms = async () => {
      const { data } = await supabase.from('app_settings').select('*').eq('key', 'terms_text').single();
      if (data) {
        setTermsText(data.value);
        setEditValue(data.value);
        if (data.updated_at) {
          setLastUpdated(new Date(data.updated_at).toLocaleString('ru-RU', { 
            day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' 
          }));
        }
      }
    };
    fetchTerms();
  }, []);

  // Сохранение изменений (Только для админа)
  const handleSave = async () => {
    setIsSaving(true);
    const now = new Date().toISOString();
    await supabase.from('app_settings').update({ value: editValue, updated_at: now }).eq('key', 'terms_text');
    setTermsText(editValue);
    setLastUpdated(new Date(now).toLocaleString('ru-RU', { 
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    }));
    setIsEditing(false);
    setIsSaving(false);
  };

  const handleAccept = () => {
    if (!isChecked && !isModal) return;
    localStorage.setItem('flux_terms_accepted', 'true');
    if (onAccept) onAccept();
  };

  // Если это модалка из настроек и она закрыта — ничего не рендерим
  if (isModal && !showModal) return null;

  // ✅ РЕЖИМ МОДАЛКИ (Открывается из настроек)
  if (isModal) {
    return (
      <AnimatePresence>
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
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Правила и Соглашение
                {isAdmin && <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full">Admin</span>}
              </h2>
              <div className="flex gap-2">
                {isAdmin && !isEditing && (
                  <button onClick={() => setIsEditing(true)} className="p-2 bg-blue-500/20 text-blue-400 rounded-full hover:bg-blue-500/30 transition-colors">
                    <EditIcon size={18} />
                  </button>
                )}
                <button onClick={onClose} className="p-2 bg-white/5 rounded-full text-white hover:bg-white/10"><XIcon size={20} /></button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto text-gray-300 text-sm space-y-4 leading-relaxed flex-1">
              {isEditing ? (
                <textarea 
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  className="w-full h-64 p-4 bg-black/50 border border-white/20 rounded-xl text-white outline-none resize-none font-mono text-sm"
                />
              ) : (
                <div className="whitespace-pre-wrap">{termsText}</div>
              )}
              
              <div className="mt-8 pt-4 border-t border-white/10 flex flex-col items-center gap-2">
                {lastUpdated && (
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <VerifiedIcon size={14} className="text-gray-500" />
                    Последнее редактирование: {lastUpdated}
                  </p>
                )}
                {isEditing && (
                  <div className="flex gap-2 w-full max-w-xs mt-2">
                    <button onClick={() => setIsEditing(false)} className="flex-1 py-2 rounded-xl bg-white/10 text-white font-bold">Отмена</button>
                    <button onClick={handleSave} disabled={isSaving} className="flex-1 py-2 rounded-xl bg-blue-500 text-white font-bold disabled:opacity-50">
                      {isSaving ? 'Сохранение...' : 'Сохранить'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  // ✅ РЕЖИМ ПЕРВОГО ВХОДА (Полноэкранный)
  return (
    <div className="h-[100dvh] w-full flex flex-col items-center justify-center p-6 relative overflow-hidden" style={{ background: 'var(--app-bg)' }}>
      
      {/* Декоративный фон */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>

      <div className="z-10 w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col items-center text-center shadow-2xl">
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

      {/* Вложенная модалка для чтения правил */}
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
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  Правила и Соглашение
                  {isAdmin && <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full">Admin</span>}
                </h2>
                <div className="flex gap-2">
                  {isAdmin && !isEditing && (
                    <button onClick={() => setIsEditing(true)} className="p-2 bg-blue-500/20 text-blue-400 rounded-full hover:bg-blue-500/30 transition-colors">
                      <EditIcon size={18} />
                    </button>
                  )}
                  <button onClick={() => setShowModal(false)} className="p-2 bg-white/5 rounded-full text-white hover:bg-white/10"><XIcon size={20} /></button>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto text-gray-300 text-sm space-y-4 leading-relaxed flex-1">
                {isEditing ? (
                  <textarea 
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    className="w-full h-64 p-4 bg-black/50 border border-white/20 rounded-xl text-white outline-none resize-none font-mono text-sm"
                  />
                ) : (
                  <div className="whitespace-pre-wrap">{termsText}</div>
                )}
                
                <div className="mt-8 pt-4 border-t border-white/10 flex flex-col items-center gap-2">
                  {lastUpdated && (
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <VerifiedIcon size={14} className="text-gray-500" />
                      Последнее редактирование: {lastUpdated}
                    </p>
                  )}
                  {isEditing && (
                    <div className="flex gap-2 w-full max-w-xs mt-2">
                      <button onClick={() => setIsEditing(false)} className="flex-1 py-2 rounded-xl bg-white/10 text-white font-bold">Отмена</button>
                      <button onClick={handleSave} disabled={isSaving} className="flex-1 py-2 rounded-xl bg-blue-500 text-white font-bold disabled:opacity-50">
                        {isSaving ? 'Сохранение...' : 'Сохранить'}
                      </button>
                    </div>
                  )}
                </div>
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
