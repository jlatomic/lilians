import type { CollectionConfig } from 'payload'
import { slugify } from '../lib/strings'

export const Productos: CollectionConfig = {
  slug: 'productos',
  labels: { singular: 'Producto', plural: 'Productos' },
  admin: {
    useAsTitle: 'nombre',
    group: 'Tienda',
    defaultColumns: ['imagenPrincipal', 'nombre', 'precio', 'precioOferta', 'categorias', 'publicado'],
    defaultSort: '-createdAt',
  },
  access: {
    read: ({ req }) => (req.user ? true : { publicado: { equals: true } }),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Producto',
          fields: [
            { name: 'nombre', type: 'text', required: true, label: 'Nombre' },
            {
              name: 'slug',
              type: 'text',
              index: true,
              label: 'Slug',
              admin: {
                description: 'Parte de la URL (/productos/<slug>-p<id>). Se genera automáticamente si se deja vacío.',
              },
            },
            {
              name: 'idExterno',
              type: 'number',
              index: true,
              label: 'ID original',
              admin: {
                description:
                  'Identificador heredado de la tienda anterior. Permite conservar las URLs originales del tipo …-p737420212.',
              },
            },
            { name: 'sku', type: 'text', label: 'Referencia (SKU)' },
            { name: 'descripcion', type: 'richText', label: 'Descripción' },
            {
              name: 'categorias',
              type: 'relationship',
              relationTo: 'categorias',
              hasMany: true,
              label: 'Categorías',
            },
          ],
        },
        {
          label: 'Imágenes',
          fields: [
            {
              name: 'imagenPrincipal',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen principal',
              admin: { description: 'Se usa en la ficha, las listas y el menú de ofertas.' },
            },
            {
              name: 'galeria',
              type: 'array',
              label: 'Más imágenes',
              labels: { singular: 'Imagen', plural: 'Imágenes' },
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', label: 'Imagen' },
                { name: 'alt', type: 'text', label: 'Texto alternativo' },
              ],
            },
          ],
        },
        {
          label: 'Precio y stock',
          fields: [
            { name: 'precio', type: 'number', required: true, min: 0, label: 'Precio (€)' },
            {
              name: 'precioOferta',
              type: 'number',
              min: 0,
              label: 'Precio de oferta (€)',
              admin: {
                description:
                  'Si se informa, el producto se muestra rebajado y aparece automáticamente en la categoría "OFERTAS".',
              },
            },
            {
              name: 'controlStock',
              type: 'checkbox',
              label: 'Controlar stock',
              admin: { description: 'Si se activa, no se puede comprar más que el stock disponible.' },
            },
            { name: 'stock', type: 'number', min: 0, defaultValue: 0, label: 'Stock' },
          ],
        },
        {
          label: 'Opciones',
          fields: [
            {
              name: 'opciones',
              type: 'array',
              label: 'Opciones',
              labels: { singular: 'Opción', plural: 'Opciones' },
              admin: { description: 'Ejemplo: "Medidas" con valores "250x180 cm" y "300x180 cm (+80 €)".' },
              fields: [
                { name: 'nombre', type: 'text', required: true, label: 'Nombre de la opción' },
                {
                  name: 'valores',
                  type: 'array',
                  required: true,
                  label: 'Valores',
                  labels: { singular: 'Valor', plural: 'Valores' },
                  admin: { description: 'Cada valor puede llevar un suplemento o descuento sobre el precio base.' },
                  fields: [
                    { name: 'nombre', type: 'text', required: true, label: 'Valor' },
                    {
                      name: 'modificador',
                      type: 'number',
                      label: 'Modificador de precio (€)',
                      admin: { description: 'Cantidad que se suma al precio base. Puede ser negativa.' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Publicación',
          fields: [
            { name: 'publicado', type: 'checkbox', defaultValue: true, label: 'Publicado' },
            { name: 'destacado', type: 'checkbox', label: 'Destacado' },
            { name: 'orden', type: 'number', defaultValue: 0, label: 'Orden manual' },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'seoTitle', type: 'text', label: 'Título SEO' },
            { name: 'seoDescription', type: 'textarea', label: 'Descripción SEO' },
          ],
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        if (data && !data.slug) {
          const source = data.nombre ?? originalDoc?.nombre ?? ''
          if (source) data.slug = slugify(String(source))
        }
        if (data && data.precioOferta !== undefined && data.precioOferta !== null) {
          const precio = Number(data.precio ?? originalDoc?.precio ?? 0)
          if (Number(data.precioOferta) >= precio) data.precioOferta = null
        }
        return data
      },
    ],
  },
}
