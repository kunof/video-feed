import './styles/main.scss';
import App from './app/App.js';
import videos from './data/videos.js';

const app = new App({
  root: document.getElementById('app'),
  videos,
});

app.init();
