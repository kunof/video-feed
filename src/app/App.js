import DataService from '../services/DataService.js';
import IntersectionService from '../services/IntersectionService.js';
import VideoFeed from '../components/VideoFeed.js';

function App(config) {
  this._root = config.root;
  this._videos = config.videos;

  this._dataService = null;
  this._intersectionService = null;
  this._feed = null;
  this._page = 1;
  this._loadingMore = false;
  this._onBeforeUnload = this.destroy.bind(this);
}

App.prototype.init = function () {
  const isMobile = /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);
  document.documentElement.classList.add(isMobile ? 'is-mobile' : 'is-desktop');

  this._dataService = new DataService(this._videos);
  this._intersectionService = new IntersectionService();

  const feedContainer = this._buildFeedContainer();
  this._root.appendChild(feedContainer);

  const videos = this._dataService.getAll();
  this._feed = new VideoFeed(feedContainer, videos, this._intersectionService);

  this._feed.on('end', () => this._loadMore());

  window.addEventListener('beforeunload', this._onBeforeUnload);
};

App.prototype._buildFeedContainer = function () {
  const container = document.createElement('div');
  container.className = 'feed';
  return container;
};

App.prototype._loadMore = function () {
  if (this._loadingMore) return;
  this._loadingMore = true;

  const next = this._videos.map((v) => ({
    ...v,
    id: `${v.id}-p${this._page}`,
  }));
  this._page += 1;
  this._feed.append(next);

  this._loadingMore = false;
};

App.prototype.destroy = function () {
  window.removeEventListener('beforeunload', this._onBeforeUnload);
  if (this._feed) this._feed.destroy();
  if (this._intersectionService) this._intersectionService.destroy();
};

export default App;
