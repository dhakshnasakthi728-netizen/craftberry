import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { AppThemeProvider } from './context/AppThemeProvider';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <AuthProvider>
        <AppThemeProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AppThemeProvider>
      </AuthProvider>
    </ToastProvider>
  </StrictMode>
);
