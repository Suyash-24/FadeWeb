import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../landing/index.css';
import DevelopersApp from './DevelopersApp.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DevelopersApp />
  </StrictMode>
);

