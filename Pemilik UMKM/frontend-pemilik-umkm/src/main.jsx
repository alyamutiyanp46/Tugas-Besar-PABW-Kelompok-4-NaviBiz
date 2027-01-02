import React from 'react';
import ReactDOM from 'react-dom/client';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/app.css';
import './styles/onboarding.css';
import './styles/dashboard-new.css';
import App from './App.jsx';
import { consumePortalHandoff } from './services/portalHandoff.js';

consumePortalHandoff();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <ToastContainer
      position="top-center"
      autoClose={2500}
      hideProgressBar
      theme="light"
      toastStyle={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, borderRadius: 12 }}
    />
  </React.StrictMode>
);
