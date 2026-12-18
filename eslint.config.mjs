import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Las imágenes las sirve nginx/Payload ya redimensionadas: no se usa el optimizador de Next.
      '@next/next/no-img-element': 'off',
      // El carrito y el consentimiento se hidratan desde localStorage en un efecto, de forma deliberada.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  globalIgnores([
    '.next/**',
    'node_modules/**',
    '.tmp/**',
    '.tools/**',
    'media/**',
    'seed-assets/**',
    'scripts/**',
    'src/app/(payload)/admin/importMap.js',
    'src/payload-types.ts',
  ]),
])
