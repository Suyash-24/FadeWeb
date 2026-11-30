import React from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../landing/index.css';
import FaqApp from './FaqApp.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FaqApp />
  </StrictMode>
);

