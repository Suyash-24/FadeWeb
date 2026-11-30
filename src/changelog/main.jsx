import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../landing/index.css';
import ChangelogApp from './ChangelogApp.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ChangelogApp />
  </StrictMode>
);

