export function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat('en-MY', { style: 'currency', currency }).format(value)
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-MY', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function humanizeStatus(value: string): string {
  return value.toLowerCase().replaceAll('_', ' ').replace(/^./, (character) => character.toUpperCase())
}
