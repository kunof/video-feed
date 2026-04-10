
export function createElement(tag, attrs) {
  const el = document.createElement(tag);

  if (!attrs) return el;

  Object.keys(attrs).forEach((key) => {
    if (key === 'className') {
      el.className = attrs[key];
    } else if (key === 'dataset') {
      Object.keys(attrs.dataset).forEach((dataKey) => {
        el.dataset[dataKey] = attrs.dataset[dataKey];
      });
    } else {
      el.setAttribute(key, attrs[key]);
    }
  });

  return el;
}
