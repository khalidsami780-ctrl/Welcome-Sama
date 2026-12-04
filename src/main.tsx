import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Self-hosted fonts: only the subsets and weights actually used (no third-party requests).
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/jost/latin-400.css';
import '@fontsource/jost/latin-500.css';
import '@fontsource-variable/cairo/wght.css';
import '@fontsource/aref-ruqaa/arabic-400.css';
import '@fontsource/aref-ruqaa/arabic-700.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/shell.css';
import './styles/scenes.css';
import './styles/experiences.css';
import './styles/chapter2.css';
import './styles/samaMood.css';
import './styles/intro.css';
import './styles/polish.css';

import { AppProvider } from './app/AppProvider';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
);
