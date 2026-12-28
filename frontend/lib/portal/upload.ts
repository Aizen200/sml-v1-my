import { api, ApiError } from './api'

/** Browsers leave the type empty for 3D models, so those go by their extension. */
const BY_EXTENSION: Record<string, string> = { glb: 'model/gltf-binary', usdz: 'model/vnd.usdz+zip' }
const typeOf = (file: File) => BY_EXTENSION[file.name.split('.').pop()?.toLowerCase() ?? ''] ?? file.type

/** Sends a file straight to S3, with a URL from `presign`, and returns its key. */
export async function upload(presign: string, file: File): Promise<string> {
  const target = await api<{ key: string; url: string; method: string; headers: Record<string, string> }>(presign, {
    method: 'POST',
    body: { mimeType: typeOf(file), sizeBytes: file.size },
  })
  const res = await fetch(target.url, { method: target.method, headers: target.headers, body: file }).catch(() => null)
  if (!res?.ok) throw new ApiError(res?.status ?? 0, 'The file could not be uploaded. Please try again.')
  return target.key
}
