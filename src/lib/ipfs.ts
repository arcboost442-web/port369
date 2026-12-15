type UploadResponse = { uri?: string; IpfsHash?: string; error?: string }

async function readUploadResponse(res: Response): Promise<string> {
  const data = await res.json().catch(() => null) as UploadResponse | null
  if (!res.ok || !data?.uri) throw new Error(data?.error ?? 'Upload failed')
  return data.uri
}

export async function uploadImageToIPFS(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/upload', { method: 'POST', body: form })
  return readUploadResponse(res)
}

export async function uploadMetaToIPFS(meta: object): Promise<string> {
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metadata: meta }),
  })
  return readUploadResponse(res)
}

export function ipfsToHttp(uri: string): string {
  if (!uri) return ''
  if (uri.startsWith('ipfs://')) return `https://gateway.pinata.cloud/ipfs/${uri.slice(7)}`
  return uri
}
