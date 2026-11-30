export default function HalloweenDecor() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Паутина в левом верхнем углу */}
      <div className="absolute -top-10 -left-10 w-64 h-64 opacity-30 animate-[swayWeb_8s_ease-in-out_infinite_alternate]"
           style={{ backgroundImage: 'url(...)', backgroundSize: 'contain' }} />
      {/* Паутина в правом верхнем углу */}
      <div className="absolute -top-10 -right-10 w-64 h-64 opacity-30 animate-[swayWebRight_8s_ease-in-out_infinite_alternate]"
           style={{ backgroundImage: 'url(...)', backgroundSize: 'contain' }} />
      {/* Паучок */}
      <div className="absolute top-5 right-20 text-3xl animate-bounce">🕷️</div>
    </div>
  );
}
