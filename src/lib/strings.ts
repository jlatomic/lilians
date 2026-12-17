export const slugify = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')

export const camelize = (value: string): string =>
  value
    .split(/[-_\s]+/)
    .map((part, index) => (index === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join('')

let counter = 0
export const uid = (prefix = 'id'): string => {
  counter = (counter + 1) % 1e6
  return `${prefix}-${Date.now().toString(36)}${counter.toString(36)}`
}
