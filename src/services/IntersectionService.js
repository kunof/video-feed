import { VISIBILITY_THRESHOLD } from '../app/constants.js';

function IntersectionService(options) {
  this._callbacks = new Map();

  const opts = Object.assign({ threshold: VISIBILITY_THRESHOLD }, options);

  this._observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const cb = this._callbacks.get(entry.target);
      if (cb) cb(entry.isIntersecting, entry);
    });
  }, opts);
}

IntersectionService.prototype.observe = function (el, callback) {
  this._callbacks.set(el, callback);
  this._observer.observe(el);
};

IntersectionService.prototype.unobserve = function (el) {
  this._callbacks.delete(el);
  this._observer.unobserve(el);
};

IntersectionService.prototype.destroy = function () {
  this._observer.disconnect();
  this._callbacks.clear();
};

export default IntersectionService;
