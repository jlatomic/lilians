import type { CollectionConfig } from 'payload'

export const Menu: CollectionConfig = {
  slug: 'menu',
  labels: { singular: 'Elemento de menú', plural: 'Menú' },
  admin: {
    useAsTitle: 'etiqueta',
    group: 'Navegación',
    defaultColumns: ['etiqueta', 'padre', 'tipo', 'orden', 'visible'],
    defaultSort: 'orden',
    description:
      'Construye el menú de la cabecera y del pie. Asigna un "Elemento padre" para crear submenús (hasta 2 niveles).',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'etiqueta',
      type: 'text',
      required: true,
      label: 'Etiqueta',
    },
    {
      name: 'tipo',
      type: 'select',
      required: true,
      defaultValue: 'pagina',
      label: 'Tipo de enlace',
      options: [
        { label: 'Página del sitio', value: 'pagina' },
        { label: 'Categoría de la tienda', value: 'categoria' },
        { label: 'Lista de categorías (submenú automático)', value: 'categorias' },
        { label: 'Otra URL', value: 'url' },
      ],
      admin: { description: '"Lista de categorías" genera un submenú con las categorías publicadas de la tienda.' },
    },
    {
      name: 'pagina',
      type: 'relationship',
      relationTo: 'paginas',
      label: 'Página',
      admin: {
        condition: (_data, siblingData) => siblingData?.tipo === 'pagina',
      },
    },
    {
      name: 'categoria',
      type: 'relationship',
      relationTo: 'categorias',
      label: 'Categoría',
      admin: {
        condition: (_data, siblingData) => siblingData?.tipo === 'categoria',
      },
    },
    {
      name: 'url',
      type: 'text',
      label: 'URL',
      admin: {
        condition: (_data, siblingData) => siblingData?.tipo === 'url',
        placeholder: '/ruta  o  https://...',
      },
    },
    {
      name: 'padre',
      type: 'relationship',
      relationTo: 'menu',
      label: 'Elemento padre',
      admin: {
        description: 'Déjalo vacío para mostrarlo en el nivel superior.',
        filterOptions: ({ id }) => ({ id: { not_equals: id } }),
      },
    },
    {
      name: 'orden',
      type: 'number',
      defaultValue: 0,
      label: 'Orden',
      admin: { description: 'Menor número, aparece antes.' },
    },
    {
      name: 'visible',
      type: 'checkbox',
      defaultValue: true,
      label: 'Visible',
    },
    {
      name: 'nuevaPestana',
      type: 'checkbox',
      label: 'Abrir en una pestaña nueva',
    },
  ],
}
