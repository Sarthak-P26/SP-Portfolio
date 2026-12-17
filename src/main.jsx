// Starts the public React page.
import React from 'react';
import { createRoot } from 'react-dom/client';
import './shared/styles.css';

function PublicPage() { return <main><h1>Portfolio site</h1></main>; }

createRoot(document.getElementById('root')).render(<PublicPage />);
