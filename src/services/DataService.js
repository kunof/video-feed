function DataService(videos) {
  this._videos = videos || [];
}

DataService.prototype.getAll = function () {
  return this._videos.slice();
};

DataService.prototype.getPage = function (page, size) {
  const start = page * size;
  return this._videos.slice(start, start + size);
};

DataService.prototype.append = function (videos) {
  this._videos = this._videos.concat(videos);
};

export default DataService;
