import type { CollectionConfig } from 'payload'
import { MEDIA_DIR } from '../lib/paths'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagen', plural: 'Imágenes' },
  admin: {
    useAsTitle: 'alt',
    group: 'Contenido',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Texto alternativo',
    },
    {
      name: 'titulo',
      type: 'text',
      label: 'Título',
      admin: { description: 'Opcional. Se muestra como pie de foto en galerías.' },
    },
  ],
  upload: {
    staticDir: MEDIA_DIR,
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumb', width: 120 },
      { name: 'card', width: 640, height: 480, position: 'centre' },
      { name: 'slider', width: 1600, height: 900, position: 'centre' },
      { name: 'gallery', width: 1200 },
      { name: 'large', width: 1920 },
    ],
  },
}
