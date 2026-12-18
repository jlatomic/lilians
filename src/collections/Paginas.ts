import type { CollectionConfig } from 'payload'
import { slugify } from '../lib/strings'

export const Paginas: CollectionConfig = {
  slug: 'paginas',
  labels: { singular: 'Página', plural: 'Páginas' },
  admin: {
    useAsTitle: 'titulo',
    group: 'Contenido',
    defaultColumns: ['titulo', 'slug', 'publicada'],
  },
  access: {
    read: ({ req }) => (req.user ? true : { publicada: { equals: true } }),
  },
  fields: [
    {
      name: 'titulo',
      type: 'text',
      required: true,
      label: 'Título',
    },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      label: 'Ruta (slug)',
      admin: {
        description:
          'Ruta completa sin la barra inicial, por ejemplo "sobre-nosotros" o "profesionales/promocion-profesionales". Se genera automáticamente si se deja vacío.',
      },
    },
    {
      name: 'bloques',
      type: 'blocks',
      label: 'Contenido',
      labels: { singular: 'Bloque', plural: 'Bloques de contenido' },
      blocks: [
        {
          slug: 'hero',
          labels: { singular: 'Cabecera con imagen', plural: 'Cabecera con imagen' },
          fields: [
            { name: 'image', type: 'upload', relationTo: 'media', label: 'Imagen de fondo' },
            {
              name: 'texto',
              type: 'text',
              required: true,
              label: 'Título',
            },
            {
              name: 'entradilla',
              type: 'textarea',
              label: 'Texto secundario',
            },
            {
              name: 'curvaInferior',
              type: 'checkbox',
              label: 'Curva decorativa en el borde inferior',
              admin: { description: 'Se pinta con el color de fondo de la página.' },
            },
            {
              name: 'estilo',
              type: 'select',
              required: true,
              defaultValue: 'centrado',
              label: 'Estilo',
              options: [
                { label: 'Título centrado sobre imagen oscurecida', value: 'centrado' },
                { label: 'Tarjeta blanca a la izquierda', value: 'tarjeta' },
                { label: 'Banda oscura (color de marca)', value: 'banda' },
              ],
            },
          ],
        },
        {
          slug: 'titulo',
          labels: { singular: 'Título', plural: 'Título' },
          fields: [
            { name: 'texto', type: 'text', required: true, label: 'Texto' },
            {
              name: 'nivel',
              type: 'select',
              required: true,
              defaultValue: 'h2',
              label: 'Nivel',
              options: [
                { label: 'H1', value: 'h1' },
                { label: 'H2', value: 'h2' },
                { label: 'H3', value: 'h3' },
              ],
            },
            {
              name: 'fuente',
              type: 'select',
              defaultValue: 'sans',
              label: 'Tipo de letra',
              options: [
                { label: 'Arial (títulos por defecto)', value: 'sans' },
                { label: 'Georgia (serif)', value: 'serif' },
              ],
            },
            { name: 'ancla', type: 'text', label: 'Ancla (id)' },
          ],
        },
        {
          slug: 'texto',
          labels: { singular: 'Texto', plural: 'Texto' },
          fields: [{ name: 'contenido', type: 'richText', label: 'Contenido' }],
        },
        {
          slug: 'dosColumnas',
          labels: { singular: 'Imagen y texto', plural: 'Imagen y texto' },
          fields: [
            { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Imagen' },
            { name: 'alt', type: 'text', label: 'Texto alternativo' },
            { name: 'titulo', type: 'text', label: 'Título' },
            {
              name: 'fuente',
              type: 'select',
              defaultValue: 'sans',
              label: 'Tipo de letra del título',
              options: [
                { label: 'Arial (títulos por defecto)', value: 'sans' },
                { label: 'Georgia (serif)', value: 'serif' },
              ],
            },
            { name: 'contenido', type: 'richText', label: 'Texto' },
            {
              name: 'fondo',
              type: 'text',
              defaultValue: '#e9e3dd',
              label: 'Color de fondo',
              admin: { placeholder: '#e9e3dd' },
            },
          ],
        },
        {
          slug: 'galeria',
          labels: { singular: 'Galería de imágenes', plural: 'Galería de imágenes' },
          fields: [
            {
              name: 'imagenes',
              type: 'array',
              required: true,
              label: 'Imágenes',
              labels: { singular: 'Imagen', plural: 'Imágenes' },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Imagen' },
                { name: 'pie', type: 'text', label: 'Pie de foto' },
                { name: 'alt', type: 'text', label: 'Texto alternativo' },
              ],
            },
            {
              name: 'porVista',
              type: 'select',
              defaultValue: '3',
              label: 'Imágenes por fila',
              options: [
                { label: '2', value: '2' },
                { label: '3', value: '3' },
                { label: '4', value: '4' },
              ],
            },
          ],
        },
        {
          slug: 'imagen',
          labels: { singular: 'Imagen con enlace', plural: 'Imagen con enlace' },
          fields: [
            { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Imagen' },
            { name: 'alt', type: 'text', label: 'Texto alternativo' },
            { name: 'enlace', type: 'text', label: 'Enlace', admin: { placeholder: '/ruta  o  https://...' } },
            { name: 'nuevaPestana', type: 'checkbox', label: 'Abrir en una pestaña nueva' },
          ],
        },
        {
          slug: 'formulario',
          labels: { singular: 'Formulario de registro', plural: 'Formulario de registro' },
          fields: [
            {
              name: 'tipo',
              type: 'select',
              required: true,
              defaultValue: 'profesionales',
              label: 'Tipo',
              options: [
                { label: 'Registro para profesionales', value: 'profesionales' },
                { label: 'Promoción para profesionales', value: 'promocion' },
              ],
            },
            { name: 'tituloLateral', type: 'text', label: 'Título a la derecha del formulario' },
            { name: 'textoLateral', type: 'richText', label: 'Texto a la derecha del formulario' },
            {
              name: 'textoLegal',
              type: 'textarea',
              label: 'Texto de consentimiento',
              admin: { description: 'Si se deja vacío se usa el texto por defecto.' },
            },
          ],
        },
      ],
    },
    {
      name: 'publicada',
      type: 'checkbox',
      defaultValue: true,
      label: 'Publicada',
    },
    {
      name: 'seoTitle',
      type: 'text',
      label: 'Título SEO',
    },
    {
      name: 'seoDescription',
      type: 'textarea',
      label: 'Descripción SEO',
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (data && !data.slug) {
          const source = data.titulo ?? originalDoc?.titulo ?? ''
          if (source) data.slug = slugify(String(source))
        }
        return data
      },
    ],
  },
}
