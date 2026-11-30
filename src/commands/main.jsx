import React from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../landing/index.css';
import CommandsApp from './CommandsApp.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CommandsApp />
  </StrictMode>
);

