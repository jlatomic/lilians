import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import type { EmailAdapter } from 'payload'
import { buildConfig } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Ajustes } from './globals/Ajustes'
import { Inicio } from './globals/Inicio'
import { Categorias } from './collections/Categorias'
import { Media } from './collections/Media'
import { Menu } from './collections/Menu'
import { Paginas } from './collections/Paginas'
import { Pedidos } from './collections/Pedidos'
import { Productos } from './collections/Productos'
import { RegistrosProfesionales } from './collections/RegistrosProfesionales'
import { Users } from './collections/Users'
import { createTransport, emailFrom, emailFromAddress, emailFromName } from './lib/email'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || ''
const serverOrigin = (() => {
  try {
    return new URL(serverURL).origin
  } catch {
    return ''
  }
})()
const allowedOrigins = Array.from(new Set([serverURL, serverOrigin].filter(Boolean)))
const extraOrigins = (process.env.PAYLOAD_EXTRA_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
const corsOrigins = Array.from(new Set([...allowedOrigins, ...extraOrigins]))

type EmailTransport = ReturnType<EmailAdapter>
type EmailMessage = Parameters<EmailTransport['sendEmail']>[0]

const smtpTransport: EmailTransport = {
  name: 'smtp',
  defaultFromAddress: emailFromAddress(),
  defaultFromName: emailFromName(),
  sendEmail: async (message: EmailMessage) => {
    const info = await createTransport().sendMail({
      from: message.from ?? emailFrom(),
      to: message.to,
      cc: message.cc,
      bcc: message.bcc,
      subject: message.subject,
      text: message.text,
      html: message.html,
    })
    return info
  },
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: " - Lilian's Artesanía",
    },
    dateFormat: 'dd/MM/yyyy HH:mm',
  },
  collections: [Menu, Paginas, Media, Categorias, Productos, Pedidos, RegistrosProfesionales, Users],
  globals: [Inicio, Ajustes],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    push: process.env.DB_PUSH === 'true',
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [],
  serverURL,
  cors: corsOrigins,
  csrf: corsOrigins,
  email: () => smtpTransport,
  i18n: {
    fallbackLanguage: 'es',
  },
})
