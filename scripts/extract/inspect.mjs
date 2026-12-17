import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('./out/shop/api/', import.meta.url))
const summarize = (value, depth = 0) => {
  if (Array.isArray(value)) return `Array(${value.length})` + (value.length && depth < 1 ? ' of ' + summarize(value[0], depth + 1) : '')
  if (value && typeof value === 'object') return '{' + Object.keys(value).slice(0, 40).join(',') + '}'
  return typeof value
}

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const raw = readFileSync(dir + file, 'utf8')
  const size = statSync(dir + file).size
  let json
  try {
    json = JSON.parse(raw)
  } catch {
    console.log(file, size, 'NOT JSON', raw.slice(0, 80))
    continue
  }
  console.log('\n###', file, size, 'bytes')
  for (const [key, val] of Object.entries(json)) {
    console.log(' ', key, '=>', summarize(val))
  }
  if (json.payload) {
    console.log('  payload keys =>', Object.keys(json.payload).join(','))
    for (const [key, val] of Object.entries(json.payload)) {
      console.log('    payload.' + key, '=>', summarize(val, 1))
    }
  }
}
