import type { GlobalConfig } from 'payload'

export const Inicio: GlobalConfig = {
  slug: 'inicio',
  label: 'Portada',
  admin: { group: 'Contenido' },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'titular',
      type: 'text',
      label: 'Titular',
      admin: { description: 'Encabezado principal bajo la galería.' },
    },
    {
      name: 'galeria',
      type: 'array',
      label: 'Galería destacada',
      labels: { singular: 'Imagen', plural: 'Imágenes' },
      admin: { description: 'Slider principal de la portada. Se muestran en el orden indicado.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Imagen' },
        { name: 'alt', type: 'text', label: 'Texto alternativo' },
        { name: 'enlace', type: 'text', label: 'Enlace al hacer clic', admin: { placeholder: '/ruta  o  https://...' } },
      ],
    },
    {
      name: 'tarjetas',
      type: 'array',
      label: 'Tarjetas de categoría',
      labels: { singular: 'Tarjeta', plural: 'Tarjetas' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Imagen' },
        { name: 'titulo', type: 'text', required: true, label: 'Título del botón' },
        { name: 'enlace', type: 'text', required: true, label: 'Enlace', admin: { placeholder: '/productos/...' } },
        { name: 'alt', type: 'text', label: 'Texto alternativo' },
      ],
    },
  ],
}
