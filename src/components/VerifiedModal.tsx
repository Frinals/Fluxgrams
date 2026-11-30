import { motion } from 'framer-motion';

export default function VerifiedModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[99999] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="rounded-3xl p-6 w-full max-w-xs text-center liquid-glass" onClick={e => e.stopPropagation()}>
        <div className="text-5xl mb-4">✅</div>
        <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--app-text)' }}>Подтвержденный аккаунт</h3>
        <p className="text-sm mb-6" style={{ color: 'var(--app-text-muted)' }}>Данный аккаунт подтверждён приложением Flux.</p>
        <button onClick={onClose} className="w-full py-3 rounded-xl font-bold text-white" style={{ background: 'var(--app-accent)' }}>Понятно</button>
      </motion.div>
    </div>
  );
}
