import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './picker.css';
import PickerApp from './PickerApp.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PickerApp />
  </StrictMode>,
);
