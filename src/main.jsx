import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CrowdProvider } from './context/CrowdContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <CrowdProvider>
        <App />
      </CrowdProvider>
    </BrowserRouter>
  </React.StrictMode>
);
