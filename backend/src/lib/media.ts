import { randomUUID } from 'node:crypto'
import { GetObjectCommand, HeadObjectCommand, NotFound, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

import { config } from '../config.js'
import { DOCUMENT_FILE_TYPES, IMAGE_TYPES, type DocumentFileType } from '../schemas/index.js'
import { HttpError } from './errors.js'

const EXPIRES_SECONDS = 5 * 60

/** Credentials come from AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY, or the server's own AWS role. */
const s3 = config.S3_BUCKET
  ? new S3Client({
      region: config.AWS_REGION,
      // otherwise the SDK signs a checksum of an empty body into the URL
      requestChecksumCalculation: 'WHEN_REQUIRED',
    })
  : null

function client(): S3Client {
  if (!s3) throw new HttpError(503, 'File uploads are not set up: S3_BUCKET is missing')
  return s3
}

export const presignImage = (mimeType: keyof typeof IMAGE_TYPES, sizeBytes: number) =>
  presign('content', IMAGE_TYPES[mimeType], mimeType, sizeBytes)

export const presignDocument = (mimeType: DocumentFileType, sizeBytes: number) =>
  presign('documents', DOCUMENT_FILE_TYPES[mimeType], mimeType, sizeBytes)

/**
 * A short-lived URL the browser can PUT one file to. Type and size are part of
 * the signature, so S3 refuses anything other than what was asked for.
 */
async function presign(folder: string, extension: string, mimeType: string, sizeBytes: number) {
  const s3 = client()
  const key = `${folder}/${new Date().getUTCFullYear()}/${randomUUID()}.${extension}`
  try {
    const url = await getSignedUrl(
      s3,
      new PutObjectCommand({ Bucket: config.S3_BUCKET, Key: key, ContentType: mimeType, ContentLength: sizeBytes }),
      { expiresIn: EXPIRES_SECONDS, signableHeaders: new Set(['host', 'content-type', 'content-length']) },
    )
    return { key, url, method: 'PUT', headers: { 'Content-Type': mimeType }, expiresIn: EXPIRES_SECONDS }
  } catch (error) {
    console.error('[media]', error)
    throw new HttpError(503, 'File uploads are not available: check the AWS credentials')
  }
}

/** What S3 holds under `key`. Its word is taken for the size and type, not the browser's. */
export async function uploadedFile(key: string): Promise<{ mimeType: string; sizeBytes: number }> {
  try {
    const head = await client().send(new HeadObjectCommand({ Bucket: config.S3_BUCKET, Key: key }))
    return { mimeType: head.ContentType ?? 'application/octet-stream', sizeBytes: head.ContentLength ?? 0 }
  } catch (error) {
    if (error instanceof HttpError) throw error
    if (error instanceof NotFound) throw new HttpError(400, 'The file has not been uploaded')
    console.error('[media]', error)
    throw new HttpError(503, 'File storage is not available: check the AWS credentials')
  }
}

/** A short-lived link to read a file, since the bucket itself is private. */
export async function downloadUrl(key: string): Promise<string> {
  try {
    return await getSignedUrl(client(), new GetObjectCommand({ Bucket: config.S3_BUCKET, Key: key }), {
      expiresIn: EXPIRES_SECONDS,
    })
  } catch (error) {
    if (error instanceof HttpError) throw error
    console.error('[media]', error)
    throw new HttpError(503, 'File storage is not available: check the AWS credentials')
  }
}
