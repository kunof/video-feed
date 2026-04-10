function EventEmitter() {
  this._events = {};
}

EventEmitter.prototype.on = function (event, fn) {
  if (!this._events[event]) {
    this._events[event] = [];
  }
  this._events[event].push(fn);
  return this;
};

EventEmitter.prototype.off = function (event, fn) {
  if (!this._events[event]) return this;
  this._events[event] = this._events[event].filter((handler) => handler !== fn);
  return this;
};

EventEmitter.prototype.emit = function (event, data) {
  if (!this._events[event]) return this;
  this._events[event].forEach((fn) => fn(data));
  return this;
};

EventEmitter.prototype.once = function (event, fn) {
  const wrapper = (data) => {
    fn(data);
    this.off(event, wrapper);
  };
  return this.on(event, wrapper);
};

export default EventEmitter;
