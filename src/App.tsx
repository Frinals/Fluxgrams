import React, { useState, useCallback, useRef, useEffect, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';

// Компоненты, которые грузятся сразу
import AuthScreen from '@/components/AuthScreen';
import BottomNav, { Tab } from '@/components/BottomNav';
import ChatList from '@/components/ChatList';
import ChatView from '@/components/ChatView';

// Тяжелые компоненты (грузятся лениво, только когда нужны)
const SettingsView = lazy(() => import('@/components/SettingsView'));
const UserProfileModal = lazy(() => import('@/components/UserProfileModal'));
const FeedView = lazy(() => import('@/components/FeedView'));
const CallsView = lazy(() => import('@/components/CallsView'));
const CallScreen = lazy(() => import('@/components/CallScreen'));
const GroupProfileModal = lazy(() => import('@/components/GroupProfileModal')); // Модалка каналов

import { useCall } from '@/hooks/useCall';
import { useNotifications } from '@/hooks/useNotifications';

// Красивый экран загрузки
const PageLoader = () => (
  <div className="h-full w-full flex flex-col items-center justify-center" style={{ background: 'var(--app-bg)' }}>
    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
    <p className="text-sm font-bold" style={{ color: 'var(--app-text-muted)' }}>Загрузка...</p>
  </div>
);

// Защита от вылетов (Error Boundary)
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return <div className="p-4 text-center text-red-500 font-bold bg-[#0f1115] h-full flex items-center justify-center">Ошибка загрузки. Попробуйте перезайти.</div>;
    return this.props.children;
  }
}

function MessengerApp() {
  const { user, loading, needsEmailVerification } = useAuth();
  
  // Навигация
  const [activeTab, setActiveTab] = useState<Tab>('chats');
  
  // Стейты для открытия экранов
  const [openChat, setOpenChat] = useState<any>(null); // { chatId, peer, group }
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [viewingGroupId, setViewingGroupId] = useState<string | null>(null);
  
  // Стейты для постов (лента)
  const [showPostModal, setShowPostModal] = useState(false);
  const [postText, setPostText] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  // Звонки и уведомления
  useNotifications();
  const { callState, remotePeer, isMuted, startCall, acceptCall, endCall, toggleMute } = useCall();

  // Звук рингтона
  const ringtoneRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (callState === 'incoming' && ringtoneRef.current) {
      ringtoneRef.current.play().catch(() => {});
    } else if (ringtoneRef.current) {
      ringtoneRef.current.pause();
      ringtoneRef.current.currentTime = 0;
    }
  }, [callState]);

  // Обработчики
  const handleOpenProfile = useCallback((id: string) => setViewingProfileId(id), []);
  
  // Открытие личного чата
  const handleOpenChat = useCallback((chatId: string, peer: any) => {
    setOpenChat({ chatId, peer, group: null });
  }, []);

  // Открытие профиля группы (модалки)
  const handleOpenGroup = useCallback((groupId: string) => {
    setViewingGroupId(groupId);
  }, []);

  // Открытие самого ЧАТА группы из модалки
  const handleOpenGroupChat = useCallback((group: any) => {
    setViewingGroupId(null); // Закрываем модалку профиля
    setOpenChat({ chatId: null, peer: null, group }); // Открываем чат
  }, []);

  const handleCreatePost = async () => {
    if (!postText.trim() || !user) return;
    setIsPosting(true);
    await supabase.from('user_posts').insert({ user_id: user.id, content: postText });
    setPostText(''); 
    setShowPostModal(false);
    setIsPosting(false);
    setViewingProfileId(user.id); // Перекидываем в профиль после поста
  };

  if (loading) return <PageLoader />;
  if (!user || needsEmailVerification) return <AuthScreen />;

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden relative" style={{ background: 'var(--app-bg)' }}>
      
      {/* Скрытый плеер для рингтона */}
      <audio ref={ringtoneRef} src="https://actions.google.com/sounds/v1/alarms/phone_alerts_and_ringtones.ogg" loop className="hidden" />

      {/* БАННЕР ВХОДЯЩЕГО ЗВОНКА */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {callState === 'incoming' && (
            <motion.div initial={{ y: -100 }} animate={{ y: 0 }} exit={{ y: -100 }} className="fixed top-4 left-4 right-4 z-[99999] rounded-3xl p-4 shadow-2xl flex items-center justify-between liquid-glass">
               <div className="flex items-center gap-3">
                 <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-xl overflow-hidden">
                   {remotePeer?.avatar_url ? <img src={remotePeer.avatar_url} className="w-full h-full object-cover" /> : (remotePeer?.display_name || 'U')[0]}
                 </div>
                 <div>
                   <p className="font-bold text-white">{remotePeer?.display_name}</p>
                   <p className="text-xs text-green-500 animate-pulse">Входящий звонок...</p>
                 </div>
               </div>
               <div className="flex gap-2">
                 <button onClick={endCall} className="w-11 h-11 rounded-full bg-red-500 flex items-center justify-center text-white active:scale-90 transition-transform">✖</button>
                 <button onClick={acceptCall} className="w-11 h-11 rounded-full bg-green-500 flex items-center justify-center text-white active:scale-90 transition-transform">📞</button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Suspense>

      {/* ПОЛНОЭКРАННЫЙ ЗВОНОК */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {(callState === 'calling' || callState === 'active') && (
            <CallScreen callState={callState} peer={remotePeer} isMuted={isMuted} toggleMute={toggleMute} endCall={endCall} />
          )}
        </AnimatePresence>
      </Suspense>

      {/* ОСНОВНОЙ КОНТЕНТ */}
      <div className="flex-1 relative overflow-hidden">
        <Suspense fallback={<PageLoader />}>
          <ErrorBoundary>
            {openChat ? (
              <ChatView 
                chatId={openChat.chatId} 
                peer={openChat.peer} 
                group={openChat.group} // <-- Передаем группу для ограничения прав
                onBack={() => setOpenChat(null)} 
                onCall={() => startCall(openChat.peer)} 
                onViewProfile={handleOpenProfile} 
              />
            ) : (
              <>
                {activeTab === 'chats' && (
                  <ChatList 
                    onOpenChat={handleOpenChat} 
                    onOpenGroup={handleOpenGroup} 
                    onViewProfile={handleOpenProfile} 
                  />
                )}
                {activeTab === 'calls' && <CallsView />}
                {activeTab === 'feed' && <FeedView onViewProfile={handleOpenProfile} />}
                {activeTab === 'settings' && <SettingsView onViewProfile={handleOpenProfile} />}
              </>
            )}
          </ErrorBoundary>
        </Suspense>
      </div>

      {/* НИЖНЯЯ ПАНЕЛЬ (Скрывается внутри чата) */}
      {!openChat && <BottomNav active={activeTab} onChange={setActiveTab} onCreatePost={() => setShowPostModal(true)} />}

      {/* МОДАЛКИ (Профиль пользователя, Профиль канала) */}
      <Suspense fallback={null}>
        <AnimatePresence>
          {viewingProfileId && (
            <UserProfileModal profileId={viewingProfileId} onClose={() => setViewingProfileId(null)} />
          )}
          {viewingGroupId && (
            <GroupProfileModal 
              groupId={viewingGroupId} 
              onClose={() => setViewingGroupId(null)} 
              onOpenChat={handleOpenGroupChat} // <-- Передаем функцию для входа в чат канала
            />
          )}
        </AnimatePresence>
      </Suspense>

      {/* МОДАЛКА СОЗДАНИЯ ПОСТА */}
      <AnimatePresence>
        {showPostModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setShowPostModal(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="rounded-3xl p-5 w-full max-w-md liquid-glass" onClick={e => e.stopPropagation()}>
              <h2 className="font-bold text-xl mb-4 text-white">Новый пост</h2>
              <textarea 
                value={postText} 
                onChange={e => setPostText(e.target.value)} 
                placeholder="О чем думаешь?" 
                className="w-full h-32 p-4 rounded-2xl outline-none border text-[16px] bg-black/20 text-white border-white/10 focus:border-blue-500 transition-colors" 
              />
              <div className="flex gap-3 mt-4">
                <button onClick={() => setShowPostModal(false)} className="flex-1 py-3 rounded-2xl font-semibold bg-white/10 text-white active:scale-95 transition-transform">Отмена</button>
                <button 
                  onClick={handleCreatePost} 
                  disabled={isPosting || !postText.trim()} 
                  className="flex-1 py-3 rounded-2xl font-semibold text-white disabled:opacity-50 bg-blue-500 active:scale-95 transition-transform" 
                >
                  {isPosting ? 'Публикация...' : 'Опубликовать'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <MessengerApp />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
