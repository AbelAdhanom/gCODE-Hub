import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx';
import './styles/global.css';
import './i18n'; // Initialize i18n

console.log('Admin app initializing...');

// Check if root element exists
const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error('Root element not found!');
  document.body.innerHTML = '<div style="color: red; padding: 20px; font-family: monospace;"><h2>Error: Root element not found</h2></div>';
} else {
  console.log('Root element found:', rootElement);
}

try {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
  console.log('Admin app mounted successfully');
} catch (error) {
  console.error('Admin app mount error:', error);
  document.body.innerHTML = `<div style="color: red; padding: 20px; font-family: monospace; background: white; min-height: 100vh;"><h2>Error Loading Admin App</h2><pre>${error.message}\n${error.stack}</pre><button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; cursor: pointer;">Reload Page</button></div>`;
}

// Add global error handler
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});
