export function formatDate(value?: string | null) {
  if (!value) {
    return 'N/A';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
}

export function formatNumber(value: number | string | undefined | null) {
  if (value === undefined || value === null || value === '') {
    return '0';
  }

  return new Intl.NumberFormat('en-US').format(Number(value));
}

export function percent(value: number | undefined | null) {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return '0%';
  }

  return `${value.toFixed(1)}%`;
}