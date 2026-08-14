import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css'

console.log('Admin app initializing...');

try {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
  console.log('Admin app mounted successfully');
} catch (error) {
  console.error('Admin app mount error:', error);
  document.body.innerHTML = `<div style="color: red; padding: 20px; font-family: monospace;"><h2>Error Loading Admin App</h2><pre>${error.message}\n${error.stack}</pre></div>`;
}
