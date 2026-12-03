import { motion } from 'framer-motion';
import { ChatIcon, PhoneIcon, SettingsIcon, PlusIcon } from '@/components/Icons';

export type Tab = 'chats' | 'calls' | 'feed' | 'settings';

export default function BottomNav({ active, onChange, onCreatePost }: { active: Tab, onChange: (t: Tab) => void, onCreatePost: () => void }) {
  return (
    <div className="fixed bottom-5 left-4 right-4 z-50 flex justify-center">
      <div className="relative w-full max-w-sm px-4 py-3 rounded-[2.5rem] liquid-glass shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-white/10 flex justify-between items-center bg-black/40 backdrop-blur-2xl">
        
        <NavBtn icon={<ChatIcon size={22} />} isActive={active === 'chats'} onClick={() => onChange('chats')} />
        <NavBtn icon={<PhoneIcon size={22} />} isActive={active === 'calls'} onClick={() => onChange('calls')} />
        
        <motion.button 
          whileTap={{ scale: 0.85, rotate: 90 }} 
          onClick={onCreatePost} 
          className="w-14 h-14 -mt-8 rounded-full flex items-center justify-center text-white shadow-[0_8px_20px_rgba(59,130,246,0.5)]" 
          style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}
        >
          <PlusIcon size={30} />
        </motion.button>

        <NavBtn icon={<span className="text-[20px]">🌐</span>} isActive={active === 'feed'} onClick={() => onChange('feed')} />
        <NavBtn icon={<SettingsIcon size={22} />} isActive={active === 'settings'} onClick={() => onChange('settings')} />
      </div>
    </div>
  );
}

const NavBtn = ({ icon, isActive, onClick }: any) => (
  <motion.button 
    whileTap={{ scale: 0.9 }} 
    onClick={onClick} 
    className="relative flex items-center justify-center w-12 h-12 rounded-full transition-colors"
    style={{ color: isActive ? '#fff' : 'var(--app-text-muted)' }}
  >
    {isActive && (
      <motion.div layoutId="nav-bg" className="absolute inset-0 rounded-full bg-white/10" transition={{ type: "spring", stiffness: 300, damping: 25 }} />
    )}
    <div className="relative z-10">{icon}</div>
  </motion.button>
);
