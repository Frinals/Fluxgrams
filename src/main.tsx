import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// РЕГИСТРАЦИЯ SERVICE WORKER ДЛЯ УВЕДОМЛЕНИЙ НА ТЕЛЕФОН
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Путь /Fluxgram/sw.js нужен, так как сайт лежит в папке /Fluxgram/
    navigator.serviceWorker.register('/Fluxgram/sw.js')
      .then(reg => {
        console.log('SW успешно зарегистрирован:', reg.scope);
      })
      .catch(err => {
        console.error('Ошибка регистрации SW:', err);
      });
  });
}

// Безопасный рендер (защита от белого экрана)
const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
} else {
  console.error("Критическая ошибка: элемент #root не найден в index.html!");
}
