import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {captureAttribution} from './utils/attribution';
import {initAnalytics} from './utils/tracking';

captureAttribution();
initAnalytics();

createRoot(document.getElementById('root')!).render(<App />);
