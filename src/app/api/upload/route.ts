const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_METADATA_BYTES = 100 * 1024

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status })
}

async function pinataResponse(response: Response) {
  const data = await response.json().catch(() => null) as { IpfsHash?: string } | null
  if (!response.ok || !data?.IpfsHash) {
    return errorResponse('IPFS upload failed. Please try again.', 502)
  }
  return Response.json({ IpfsHash: data.IpfsHash, uri: `ipfs://${data.IpfsHash}` })
}

export async function POST(request: Request) {
  const jwt = process.env.PINATA_JWT
  if (!jwt) {
    return errorResponse('IPFS uploads are not configured on the server.', 500)
  }

  const contentType = request.headers.get('content-type') ?? ''

  try {
    if (contentType.includes('multipart/form-data')) {
      const incoming = await request.formData()
      const file = incoming.get('file')

      if (!(file instanceof File)) {
        return errorResponse('An image file is required.', 400)
      }
      if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
        return errorResponse('Image must be between 1 byte and 5MB.', 400)
      }
      if (!file.type.startsWith('image/')) {
        return errorResponse('Only image uploads are allowed.', 400)
      }

      const form = new FormData()
      form.append('file', file)
      form.append('pinataMetadata', JSON.stringify({ name: file.name || 'token-image' }))
      form.append('pinataOptions', JSON.stringify({ cidVersion: 1 }))

      const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}` },
        body: form,
      })
      return pinataResponse(response)
    }

    if (contentType.includes('application/json')) {
      const body = await request.json().catch(() => null) as { metadata?: unknown } | Record<string, unknown> | null
      const metadata = body && 'metadata' in body ? body.metadata : body

      if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
        return errorResponse('Token metadata is required.', 400)
      }
      if (JSON.stringify(metadata).length > MAX_METADATA_BYTES) {
        return errorResponse('Token metadata is too large.', 400)
      }

      const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          pinataContent: metadata,
          pinataMetadata: { name: 'token-meta.json' },
          pinataOptions: { cidVersion: 1 },
        }),
      })
      return pinataResponse(response)
    }

    return errorResponse('Unsupported upload type.', 415)
  } catch {
    return errorResponse('IPFS upload failed. Please try again.', 502)
  }
}
