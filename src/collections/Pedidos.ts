import type { CollectionConfig } from 'payload'

const soloAdmin = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

export const Pedidos: CollectionConfig = {
  slug: 'pedidos',
  labels: { singular: 'Pedido', plural: 'Pedidos' },
  admin: {
    useAsTitle: 'numero',
    group: 'Tienda',
    defaultColumns: ['numero', 'nombre', 'total', 'estado', 'createdAt'],
    defaultSort: '-createdAt',
    description: 'Solicitudes de pedido realizadas desde la tienda.',
  },
  access: {
    read: soloAdmin,
    create: soloAdmin,
    update: soloAdmin,
    delete: soloAdmin,
  },
  fields: [
    { name: 'numero', type: 'text', unique: true, label: 'Número' },
    { name: 'nombre', type: 'text', required: true, label: 'Nombre' },
    { name: 'email', type: 'email', required: true, label: 'e-Mail' },
    { name: 'telefono', type: 'text', label: 'Teléfono' },
    {
      name: 'direccion',
      type: 'group',
      label: 'Dirección de envío',
      fields: [
        { name: 'calle', type: 'text', label: 'Calle' },
        { name: 'codigoPostal', type: 'text', label: 'Código Postal' },
        { name: 'poblacion', type: 'text', label: 'Población' },
        { name: 'provincia', type: 'text', label: 'Provincia' },
        { name: 'pais', type: 'text', defaultValue: 'España', label: 'País' },
      ],
    },
    { name: 'comentarios', type: 'textarea', label: 'Comentarios' },
    {
      name: 'articulos',
      type: 'array',
      required: true,
      label: 'Artículos',
      labels: { singular: 'Artículo', plural: 'Artículos' },
      fields: [
        { name: 'producto', type: 'relationship', relationTo: 'productos', label: 'Producto' },
        { name: 'nombre', type: 'text', required: true, label: 'Nombre' },
        { name: 'detalle', type: 'text', label: 'Opciones' },
        { name: 'cantidad', type: 'number', required: true, min: 1, label: 'Cantidad' },
        { name: 'precio', type: 'number', required: true, min: 0, label: 'Precio unitario' },
      ],
    },
    { name: 'total', type: 'number', required: true, min: 0, label: 'Total' },
    {
      name: 'estado',
      type: 'select',
      required: true,
      defaultValue: 'nuevo',
      label: 'Estado',
      options: [
        { label: 'Nuevo', value: 'nuevo' },
        { label: 'Contactado', value: 'contactado' },
        { label: 'Completado', value: 'completado' },
        { label: 'Cancelado', value: 'cancelado' },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data && !data.numero) {
          const now = new Date()
          const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
          const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
          data.numero = `LIL-${ymd}-${rand}`
        }
        return data
      },
    ],
  },
}
