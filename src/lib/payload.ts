import config from '@payload-config'
import { getPayload } from 'payload'

export type PayloadClient = Awaited<ReturnType<typeof getPayload>>

export const getPayloadClient = (): Promise<PayloadClient> => getPayload({ config })
