import type { CollectionConfig } from 'payload'

const soloAdmin = ({ req }: { req: { user?: unknown } }) => Boolean(req.user)

export const RegistrosProfesionales: CollectionConfig = {
  slug: 'registros-profesionales',
  labels: { singular: 'Registro', plural: 'Registros de profesionales' },
  admin: {
    useAsTitle: 'nombreNegocio',
    group: 'Mensajes',
    defaultColumns: ['nombreNegocio', 'personaContacto', 'email', 'telefono', 'origen', 'createdAt'],
    defaultSort: '-createdAt',
    description: 'Envíos del formulario de registro para profesionales.',
  },
  access: {
    read: soloAdmin,
    create: soloAdmin,
    update: soloAdmin,
    delete: soloAdmin,
  },
  fields: [
    { name: 'nombreNegocio', type: 'text', required: true, label: 'Nombre de la tienda o negocio' },
    { name: 'cifNif', type: 'text', required: true, label: 'CIF o NIF' },
    { name: 'sector', type: 'text', required: true, label: 'Sector de actividad' },
    { name: 'personaContacto', type: 'text', required: true, label: 'Persona de contacto' },
    { name: 'telefono', type: 'text', required: true, label: 'Teléfono de contacto' },
    { name: 'email', type: 'email', required: true, label: 'e-Mail' },
    { name: 'direccion', type: 'text', label: 'Dirección' },
    { name: 'codigoPostal', type: 'text', label: 'Código Postal' },
    { name: 'poblacion', type: 'text', label: 'Población' },
    { name: 'provincia', type: 'text', label: 'Provincia' },
    { name: 'pais', type: 'text', label: 'País' },
    { name: 'consentimiento', type: 'checkbox', required: true, label: 'Consentimiento' },
    {
      name: 'origen',
      type: 'select',
      required: true,
      defaultValue: 'profesionales',
      label: 'Origen',
      options: [
        { label: 'Profesionales', value: 'profesionales' },
        { label: 'Promoción Profesionales', value: 'promocion' },
      ],
    },
  ],
}
