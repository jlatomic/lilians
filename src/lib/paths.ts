import path from 'path'

/** Carpeta donde Payload guarda las imágenes subidas (nginx la sirve directamente en producción). */
export const MEDIA_DIR = path.resolve(process.cwd(), 'media')
