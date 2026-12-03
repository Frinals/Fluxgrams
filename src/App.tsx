import React, { useState, useCallback, useRef, useEffect, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';
import AuthScreen from '@/components/AuthScreen';
import BottomNav, { Tab } from '@/components/BottomNav';
import ChatList from '@/components/ChatList';
import ChatView from '@/components/ChatView';
import { useCall } from '@/hooks/useCall';
import { useNotifications } from '@/hooks/useNotifications';

// Ленивая загрузка
const SettingsView = lazy(() => import('@/components/SettingsView'));
const UserProfileModal = lazy(() => import('@/components/UserProfileModal'));
const FeedView = lazy(() => import('@/components/FeedView'));
const CallsView = lazy(() => import('@/components/CallsView'));
const CallScreen = lazy(() => import('@/components/CallScreen'));

const PageLoader = () => (
  <div className="h-full w-full flex flex-col items-center justify-center" style={{ background: 'var(--app-bg)' }}>
    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
    <p className="text-sm font-bold" style={{ color: 'var(--app-text-muted)' }}>Загрузка...</p>
  </div>
);

class ErrorBoundary extends React.Component<{ children: React.ReactNode, fallback?: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return this.props.fallback || <div className="p-4 text-center text-red-500 font-bold">Ошибка загрузки раздела</div>;
    return this.props.children;
  }
}

function MessengerApp() {
  const { user, loading, needsEmailVerification } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('chats');
  const [openChat, setOpenChat] = useState<any>(null);
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  
  useNotifications();
  const { callState, remotePeer, isMuted, startCall, acceptCall, endCall, toggleMute } = useCall();

  const ringtoneRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (callState === 'incoming' && ringtoneRef.current) ringtoneRef.current.play().catch(() => {});
    else if (ringtoneRef.current) { ringtoneRef.current.pause(); ringtoneRef.current.currentTime = 0; }
  }, [callState]);

  if (loading) return <PageLoader />;
  if (!user || needsEmailVerification) return <AuthScreen />;

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden relative" style={{ background: 'var(--app-bg)' }}>
      <audio ref={ringtoneRef} src="https://actions.google.com/sounds/v1/alarms/phone_alerts_and_ringtones.ogg" loop className="hidden" />

      <Suspense fallback={null}>
        <AnimatePresence>
          {callState === 'incoming' && (
            <motion.div initial={{ y: -100 }} animate={{ y: 0 }} exit={{ y: -100 }} className="fixed top-4 left-4 right-4 z-[99999] rounded-3xl p-4 shadow-2xl flex items-center justify-between liquid-glass">
               <div className="flex items-center gap-3">
                 <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-xl">
                   {remotePeer?.avatar_url ? <img src={remotePeer.avatar_url} className="w-full h-full rounded-full object-cover" /> : (remotePeer?.display_name || 'U')[0]}
                 </div>
                 <div>
                   <p className="font-bold text-white">{remotePeer?.display_name}</p>
                   <p className="text-xs text-green-500 animate-pulse">Входящий звонок...</p>
                 </div>
               </div>
               <div className="flex gap-2">
                 <button onClick={endCall} className="w-11 h-11 rounded-full bg-red-500 flex items-center justify-center text-white">✖</button>
                 <button onClick={acceptCall} className="w-11 h-11 rounded-full bg-green-500 flex items-center justify-center text-white">📞</button>
               </div>
            </motion.div>
          )}
          {(callState === 'calling' || callState === 'active') && (
            <CallScreen callState={callState} peer={remotePeer} isMuted={isMuted} toggleMute={toggleMute} endCall={endCall} />
          )}
        </AnimatePresence>
      </Suspense>

      {/* Контент вкладок */}
      <div className="flex-1 relative overflow-hidden">
        {openChat ? (
          <ChatView chatId={openChat.chatId} peer={openChat.peer} group={null} onBack={() => setOpenChat(null)} onCall={() => startCall(openChat.peer)} onViewProfile={setViewingProfileId} />
        ) : (
          <Suspense fallback={<PageLoader />}>
            <ErrorBoundary>
              {activeTab === 'chats' && <ChatList onOpenChat={(c, p) => setOpenChat({ chatId: c, peer: p })} onViewProfile={setViewingProfileId} />}
              {activeTab === 'calls' && <CallsView />}
              {activeTab === 'feed' && <FeedView onViewProfile={setViewingProfileId} />}
              {activeTab === 'settings' && <SettingsView onViewProfile={setViewingProfileId} />}
            </ErrorBoundary>
          </Suspense>
        )}
      </div>

      {!openChat && <BottomNav active={activeTab} onChange={setActiveTab} onCreatePost={() => {}} />}

      <Suspense fallback={null}>
        <AnimatePresence>
          {viewingProfileId && <UserProfileModal profileId={viewingProfileId} onClose={() => setViewingProfileId(null)} />}
        </AnimatePresence>
      </Suspense>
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
