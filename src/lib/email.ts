import nodemailer from 'nodemailer'

export type MailTransport = ReturnType<typeof nodemailer.createTransport>

let cached: MailTransport | undefined

export const isEmailConfigured = (): boolean => Boolean(process.env.SMTP_HOST)

export const createTransport = (): MailTransport => {
  if (cached) return cached
  cached = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? '' } : undefined,
  })
  return cached
}

export const emailFromName = (): string => process.env.SMTP_FROM_NAME ?? "Lilian's Artesanía"

export const emailFromAddress = (): string =>
  process.env.SMTP_FROM_ADDRESS ??
  `no-reply@${process.env.NEXT_PUBLIC_SERVER_URL ? new URL(process.env.NEXT_PUBLIC_SERVER_URL).hostname : 'localhost'}`

export const emailFrom = (): string => process.env.SMTP_FROM ?? `"${emailFromName()}" <${emailFromAddress()}>`

export type NotificationMail = {
  to: string
  subject: string
  html: string
  text: string
  replyTo?: string
}

/** Destinatario de los avisos de la web (registros y pedidos). */
export const notificationRecipient = (): string => process.env.EMAIL_AVISOS ?? process.env.SMTP_USER ?? ''

export const sendNotification = async (mail: NotificationMail): Promise<boolean> => {
  if (!isEmailConfigured() || !mail.to) return false
  try {
    await createTransport().sendMail({
      from: emailFrom(),
      to: mail.to,
      replyTo: mail.replyTo,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    })
    return true
  } catch (err) {
    console.error('[email] No se pudo enviar el aviso:', err)
    return false
  }
}

export const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
