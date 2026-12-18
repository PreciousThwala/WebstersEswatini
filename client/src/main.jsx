import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import PreciousErrorBoundary from './PreciousErrorBoundary.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <PreciousErrorBoundary>
    <App />
  </PreciousErrorBoundary>,
);
