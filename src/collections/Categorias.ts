import type { CollectionConfig } from 'payload'
import { slugify } from '../lib/strings'

export const Categorias: CollectionConfig = {
  slug: 'categorias',
  labels: { singular: 'Categoría', plural: 'Categorías' },
  admin: {
    useAsTitle: 'nombre',
    group: 'Tienda',
    defaultColumns: ['nombre', 'slug', 'publicada', 'mostrarEnMenu', 'orden'],
    defaultSort: 'orden',
  },
  access: {
    read: ({ req }) => (req.user ? true : { publicada: { equals: true } }),
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      index: true,
      label: 'Slug',
      admin: {
        description:
          'Parte de la URL (/productos/<slug>-c<id>). Se genera automáticamente si se deja vacío. Debe ser único entre las categorías principales.',
      },
    },
    {
      name: 'idExterno',
      type: 'number',
      index: true,
      label: 'ID original',
      admin: {
        description:
          'Identificador heredado de la tienda anterior. Permite conservar las URLs originales del tipo …-c178815017.',
      },
    },
    {
      name: 'descripcion',
      type: 'richText',
      label: 'Descripción',
    },
    {
      name: 'padre',
      type: 'relationship',
      relationTo: 'categorias',
      label: 'Categoría padre',
      admin: {
        description: 'Déjala vacía para que sea una categoría principal (aparece en el submenú "Productos").',
        filterOptions: ({ id }) => ({ id: { not_equals: id } }),
      },
    },
    {
      name: 'imagen',
      type: 'upload',
      relationTo: 'media',
      label: 'Imagen',
    },
    {
      name: 'orden',
      type: 'number',
      defaultValue: 0,
      label: 'Orden',
      admin: { description: 'Menor número, aparece antes.' },
    },
    {
      name: 'publicada',
      type: 'checkbox',
      defaultValue: true,
      label: 'Publicada',
    },
    {
      name: 'mostrarEnMenu',
      type: 'checkbox',
      defaultValue: true,
      label: 'Mostrar en el menú',
      admin: { description: 'Se incluye automáticamente en el submenú "Productos".' },
    },
    {
      name: 'esOfertas',
      type: 'checkbox',
      label: 'Categoría de ofertas',
      admin: {
        description:
          'Si se activa, la categoría lista automáticamente todos los productos con precio de oferta, además de los suyos propios.',
      },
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
          const source = data.nombre ?? originalDoc?.nombre ?? ''
          if (source) data.slug = slugify(String(source))
        }
        return data
      },
    ],
  },
}
