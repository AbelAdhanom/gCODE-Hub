import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import './i18n'; // Initialize i18n

console.log('Frontend app initializing...');

try {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log('Frontend app mounted successfully');
} catch (error) {
  console.error('Frontend app mount error:', error);
  document.body.innerHTML = `<div style="color: red; padding: 20px; font-family: monospace;"><h2>Error Loading Frontend App</h2><pre>${error.message}\n${error.stack}</pre></div>`;
}
