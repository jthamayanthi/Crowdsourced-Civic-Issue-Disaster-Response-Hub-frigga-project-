const UNITS = [
  ['yr', 31536000],
  ['month', 2592000],
  ['day', 86400],
  ['hr', 3600],
  ['min', 60],
  ['sec', 1],
];

export function timeAgo(dateStr) {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  const [unit, size] = UNITS.find(([, s]) => seconds >= s) || UNITS[UNITS.length - 1];
  const value = Math.floor(seconds / size);
  return `${value} ${unit}${value > 1 && ['month', 'day', 'yr', 'hr'].includes(unit) ? 's' : ''} ago`;
}

export const CATEGORIES = [
  { value: 'flood', label: 'Flood' },
  { value: 'pothole', label: 'Pothole' },
  { value: 'fallen_tree', label: 'Fallen tree' },
  { value: 'fire', label: 'Fire' },
  { value: 'power_outage', label: 'Power outage' },
  { value: 'water_supply', label: 'Water supply' },
  { value: 'garbage', label: 'Garbage' },
  { value: 'other', label: 'Other' },
];
export const SEVERITIES = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];
export const STATUSES = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
];

export const labelFor = (list, value) => list.find((o) => o.value === value)?.label || value;
