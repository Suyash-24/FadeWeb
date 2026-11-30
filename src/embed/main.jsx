import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../landing/index.css';
import EmbedApp from './EmbedApp.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <EmbedApp />
  </StrictMode>
);

