import type { GlobalConfig } from 'payload'

export const Ajustes: GlobalConfig = {
  slug: 'ajustes',
  label: 'Ajustes del sitio',
  admin: { group: 'Administración' },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identidad',
          fields: [
            { name: 'nombreSitio', type: 'text', required: true, defaultValue: "Lilian's Artesanía", label: 'Nombre del sitio' },
            { name: 'logotipo', type: 'upload', relationTo: 'media', label: 'Logotipo' },
            { name: 'descripcionSeo', type: 'textarea', label: 'Descripción SEO por defecto' },
          ],
        },
        {
          label: 'Contacto',
          fields: [
            { name: 'email', type: 'email', label: 'e-Mail' },
            { name: 'whatsapp', type: 'text', label: 'WhatsApp', admin: { placeholder: '+34 722 500 927' } },
            {
              name: 'direccion',
              type: 'group',
              label: 'Dirección',
              fields: [
                { name: 'calle', type: 'text', label: 'Calle' },
                { name: 'codigoPostal', type: 'text', label: 'Código Postal' },
                { name: 'poblacion', type: 'text', label: 'Población' },
                { name: 'provincia', type: 'text', label: 'Provincia' },
                { name: 'pais', type: 'text', defaultValue: 'España', label: 'País' },
              ],
            },
            { name: 'horario', type: 'text', label: 'Horario', admin: { placeholder: 'Lun–Vie 07:00–18:00' } },
            { name: 'latitud', type: 'number', label: 'Latitud' },
            { name: 'longitud', type: 'number', label: 'Longitud' },
            { name: 'emailPedidos', type: 'email', label: 'e-Mail para avisos', admin: { description: 'Destino de los avisos de registros y pedidos.' } },
          ],
        },
        {
          label: 'Pie y cabecera',
          fields: [
            { name: 'pieTexto1', type: 'text', label: 'Texto del pie (columna 1)' },
            { name: 'pieTexto2', type: 'text', label: 'Texto del pie (columna 2)' },
            {
              name: 'mostrarCuenta',
              type: 'checkbox',
              label: 'Mostrar icono de cuenta',
              admin: { description: 'Solo si hay una URL de cuenta configurada.' },
            },
            { name: 'urlCuenta', type: 'text', label: 'URL de la cuenta de cliente' },
            {
              name: 'mostrarBuscador',
              type: 'checkbox',
              defaultValue: true,
              label: 'Mostrar buscador de productos',
            },
          ],
        },
        {
          label: 'Tienda',
          fields: [
            { name: 'tituloTienda', type: 'text', defaultValue: 'Tienda', label: 'Título de la tienda' },
            { name: 'imagenTienda', type: 'upload', relationTo: 'media', label: 'Imagen de cabecera de la tienda' },
            { name: 'textoBienvenida', type: 'richText', label: 'Texto de bienvenida (opcional)' },
          ],
        },
        {
          label: 'Privacidad',
          fields: [
            {
              name: 'mostrarBannerCookies',
              type: 'checkbox',
              defaultValue: true,
              label: 'Mostrar banner de cookies',
            },
            {
              name: 'textoBannerCookies',
              type: 'textarea',
              label: 'Texto del banner',
              admin: { description: 'Si se deja vacío se usa el texto por defecto.' },
            },
            {
              name: 'servicios',
              type: 'array',
              label: 'Servicios de la Configuración de privacidad',
              labels: { singular: 'Servicio', plural: 'Servicios' },
              fields: [
                { name: 'identificador', type: 'text', required: true, label: 'Identificador' },
                { name: 'nombre', type: 'text', required: true, label: 'Nombre' },
                { name: 'descripcion', type: 'textarea', label: 'Descripción' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
