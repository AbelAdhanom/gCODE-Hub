import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

import './assets/styles/tokens.css';
import './assets/styles/global.css';
import './assets/styles/layout.css';
import './assets/styles/login.css';
import './assets/styles/profile.css';
import './assets/styles/landing.css';
import './assets/styles/admin.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
