const numbers = new Intl.NumberFormat('en-US');

export const formatNumber = value => numbers.format(value);

// A widget may depend on several independently loaded values.
export function widgetStatus(data, keys) {
  if (keys.some(key => data[key]?.status === 'error')) return 'error';
  if (keys.some(key => data[key]?.status !== 'ready')) return 'loading';
  return 'ready';
}
