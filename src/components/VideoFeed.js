import EventEmitter from '../core/EventEmitter.js';
import VideoItem from './VideoItem.js';
import { PRELOAD_AHEAD } from '../app/constants.js';

function VideoFeed(container, videos, intersectionService) {
  EventEmitter.call(this);

  this._container = container;
  this._intersection = intersectionService;
  this._items = [];
  this._activeIndex = -1;
  this._onActiveBuffering = null;
  this._pressureTimer = null;

  this._isScrolling = false;

  this._build(videos);
  this._initVisibility();
  this._initKeyboard();
}

VideoFeed.prototype = Object.create(EventEmitter.prototype);

VideoFeed.prototype._initKeyboard = function () {
  this._onKeyDown = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();

    if (this._isScrolling) return;

    const direction = e.key === 'ArrowDown' ? 1 : -1;
    const targetIndex = this._activeIndex + direction;

    if (targetIndex < 0 || targetIndex >= this._items.length) return;

    this._isScrolling = true;
    this._items[targetIndex].el.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => {
      this._isScrolling = false;
    }, 600);
  };

  document.addEventListener('keydown', this._onKeyDown);
};

VideoFeed.prototype._initVisibility = function () {
  this._onVisibilityChange = () => {
    const item = this._items[this._activeIndex];
    if (!item) return;

    if (document.hidden) {
      this._hiddenWhilePlaying = !item._manuallyPaused;
      item.player.pause();
    } else if (this._hiddenWhilePlaying) {
      item.player.play();
    }
  };

  document.addEventListener('visibilitychange', this._onVisibilityChange);
};

VideoFeed.prototype._build = function (videos) {
  videos.forEach((data) => {
    const item = new VideoItem(data);
    const el = item.render();

    this._container.appendChild(el);
    this._items.push(item);

    this._intersection.observe(el, (isVisible) => {
      if (isVisible) this._onItemVisible(this._items.indexOf(item));
    });
  });
};

VideoFeed.prototype._onItemVisible = function (index) {
  if (this._activeIndex === index) return;

  if (this._activeIndex >= 0) {
    const prev = this._items[this._activeIndex];
    if (this._onActiveBuffering) {
      prev.off('buffering', this._onActiveBuffering);
      this._onActiveBuffering = null;
    }
    clearTimeout(this._pressureTimer);
    this._pressureTimer = null;
    prev.deactivate();
  }

  this._activeIndex = index;
  this._items[index].activate();

  this._onActiveBuffering = (isBuffering) => {
    if (isBuffering) {
      this._pressureTimer = setTimeout(() => {
        const prevItem = this._items[index - 1];
        if (prevItem) prevItem.unload();
      }, 1500);
    } else {
      clearTimeout(this._pressureTimer);
      this._pressureTimer = null;
    }
  };
  this._items[index].on('buffering', this._onActiveBuffering);

  this._updateVirtualization(index);
  this.emit('change', { index, item: this._items[index] });

  if (index >= this._items.length - PRELOAD_AHEAD - 1) {
    this.emit('end');
  }
};

VideoFeed.prototype._updateVirtualization = function (activeIndex) {
  this._items.forEach((item, i) => {
    const offset = i - activeIndex;

    if (offset >= 0 && offset <= PRELOAD_AHEAD) {
      item.load();
    } else if (offset < -1 || offset > PRELOAD_AHEAD) {
      item.unload();
    }
  });
};

VideoFeed.prototype.append = function (videos) {
  this._build(videos);
};

VideoFeed.prototype.destroy = function () {
  document.removeEventListener('keydown', this._onKeyDown);
  document.removeEventListener('visibilitychange', this._onVisibilityChange);

  this._items.forEach((item) => {
    if (item.el) this._intersection.unobserve(item.el);
    item.destroy();
  });
  this._items = [];
};

export default VideoFeed;
