import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// GitHub Pages serves 404.html for nested routes. Restore the requested
// route from sessionStorage before BrowserRouter reads the current URL.
try {
  const storedRoute = sessionStorage.getItem('gh-pages-redirect');
  if (storedRoute) {
    sessionStorage.removeItem('gh-pages-redirect');
    const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
    const routePath = storedRoute.replace(/^\/+/, '');
    window.history.replaceState(
      null,
      '',
      `${basePath}/${routePath}`,
    );
  }
} catch {
  // Private browsing modes may restrict sessionStorage; the app still boots.
}

createRoot(document.getElementById('root')!).render(<App />);
