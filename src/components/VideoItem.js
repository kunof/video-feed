import EventEmitter from '../core/EventEmitter.js';
import VideoPlayer from './VideoPlayer.js';
import { createElement } from '../utils/dom.js';

let isGlobalMuted = true;

function VideoItem(data) {
  EventEmitter.call(this);

  this.data = data;
  this.el = null;
  this.player = null;
  this._manuallyPaused = false;
}

VideoItem.prototype = Object.create(EventEmitter.prototype);

VideoItem.prototype.render = function () {
  const videoEl = createElement('video', {
    className: 'video-item__video',
    loop: '',
    playsinline: '',
  });
  videoEl.muted = isGlobalMuted;
  if (this.data.poster) videoEl.poster = this.data.poster;

  const spinner  = createElement('div',    { className: 'video-item__spinner' });
  const playIcon = createElement('div',    { className: 'video-item__play-icon' });
  const muteBtn  = createElement('button', { className: 'video-item__mute-btn' });
  playIcon.textContent = '▶';
  muteBtn.textContent  = isGlobalMuted ? '🔇' : '🔊';

  const playerEl = createElement('div', { className: 'video-item__player' });
  playerEl.appendChild(videoEl);
  playerEl.appendChild(spinner);
  playerEl.appendChild(playIcon);
  playerEl.appendChild(muteBtn);

  const wrapper = createElement('div', { className: 'video-item' });
  wrapper.appendChild(playerEl);

  this.el     = wrapper;
  this.player = new VideoPlayer(videoEl);

  this.player.onBuffering((isBuffering) => {
    this.el.classList.toggle('video-item--loading', isBuffering);
    this.emit('buffering', isBuffering);
  });

  this.player.onError(() => {
    this.el.classList.remove('video-item--loading');
    this.el.classList.add('video-item--error');
  });

  playerEl.addEventListener('click', () => this._toggleManualPause());

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isGlobalMuted = !isGlobalMuted;
    document.querySelectorAll('.video-item__video').forEach((v) => { v.muted = isGlobalMuted; });
    document.querySelectorAll('.video-item__mute-btn').forEach((btn) => {
      btn.textContent = isGlobalMuted ? '🔇' : '🔊';
    });
  });

  return this.el;
};

VideoItem.prototype.load = function () {
  this.player.load(this.data.src);
};

VideoItem.prototype.activate = function () {
  this.load();
  this.player.reset();
  this._manuallyPaused = false;
  this.el.classList.remove('video-item--paused');
  this.player.play();
  this.el.classList.add('video-item--active');
  this.emit('active', this);
};

VideoItem.prototype.deactivate = function () {
  this.player.pause();
  this._manuallyPaused = false;
  this.el.classList.remove('video-item--active', 'video-item--paused');
  this.emit('inactive', this);
};

VideoItem.prototype._toggleManualPause = function () {
  this._manuallyPaused = !this._manuallyPaused;
  this.el.classList.toggle('video-item--paused', this._manuallyPaused);

  if (this._manuallyPaused) {
    this.player.pause();
  } else {
    this.player.play();
  }
};

VideoItem.prototype.unload = function () {
  this.player.unload();
};

VideoItem.prototype.destroy = function () {
  this.player.destroy();
  if (this.el && this.el.parentNode) {
    this.el.parentNode.removeChild(this.el);
  }
};

export default VideoItem;
