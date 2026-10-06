import type { PayloadRequest, UploadField } from 'payload'

export function imageUpload(name: string, label: string): UploadField {
  return {
    name,
    label,
    type: 'upload',
    relationTo: 'media',
    filterOptions: { mimeType: { contains: 'image/' } },
    validate: async (value: unknown, { req }: { req: PayloadRequest }) => {
      if (value == null || value === '') return true
      const input =
        typeof value === 'object' && 'id' in value ? value.id : value
      const id =
        typeof input === 'string' && /^[1-9]\d*$/.test(input)
          ? Number(input)
          : input
      if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1)
        return '이미지를 선택하세요.'
      const file = await req.payload.findByID({
        collection: 'media',
        id,
        depth: 0,
        overrideAccess: false,
        req,
      })
      return file.mimeType?.startsWith('image/') || '이미지 파일을 선택하세요.'
    },
  }
}
