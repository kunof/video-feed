function VideoPlayer(videoEl) {
  this.el = videoEl;
  this._loaded = false;
  this._handlers = [];
}

VideoPlayer.prototype.load = function (src) {
  if (this._loaded) return;
  this.el.src = src;
  this.el.load();
  this._loaded = true;
};

VideoPlayer.prototype.play = function () {
  if (!this._loaded) return Promise.resolve();
  this._playPromise = this.el.play().catch(function () {});
  return this._playPromise;
};

VideoPlayer.prototype.pause = function () {
  if (this._playPromise) {
    this._playPromise.then(() => {
      if (!this.el.paused) this.el.pause();
    });
    this._playPromise = null;
  } else if (!this.el.paused) {
    this.el.pause();
  }
};

VideoPlayer.prototype.reset = function () {
  this.el.currentTime = 0;
};

VideoPlayer.prototype.unload = function () {
  this.pause();
  this.el.removeAttribute('src');
  this.el.load();
  this._loaded = false;
};

VideoPlayer.prototype.isLoaded = function () {
  return this._loaded;
};

VideoPlayer.prototype.onBuffering = function (callback) {
  this._on('waiting', () => callback(true));
  this._on('playing', () => callback(false));
  this._on('canplay', () => callback(false));
};

VideoPlayer.prototype.onError = function (callback) {
  this._on('error', callback);
};

VideoPlayer.prototype._on = function (event, handler) {
  this.el.addEventListener(event, handler);
  this._handlers.push({ event, handler });
};

VideoPlayer.prototype.destroy = function () {
  this._handlers.forEach(({ event, handler }) => {
    this.el.removeEventListener(event, handler);
  });
  this._handlers = [];
};

export default VideoPlayer;
