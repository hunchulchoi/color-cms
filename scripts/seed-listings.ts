import { createLocalReq, getPayload } from 'payload'
import config from '../src/payload.config'
import { createVisualConfig } from '../src/lib/visual/config'
import { upgradeListingDraft } from '../src/lib/visual/listing-data'
const payload = await getPayload({ config })
try {
  const req = await createLocalReq(
    { context: { disableRevalidation: true } },
    payload,
  )
  for (const key of ['gallery', 'stories'] as const) {
    const result = await payload.find({
      collection: 'pages',
      draft: true,
      depth: 0,
      limit: 1,
      where: { systemKey: { equals: key } },
    })
    const page = result.docs[0]
    if (!page)
      throw new Error('먼저 seed:screens로 기능 화면 초안을 생성하세요.')
    const data = upgradeListingDraft(
      page,
      key,
      createVisualConfig().components.Hero.defaultProps!,
    )
    if (!data)
      console.log(`${key} 유지: 편집 또는 발행된 내용은 덮어쓰지 않습니다.`)
    else {
      await payload.update({
        collection: 'pages',
        id: page.id,
        req,
        draft: true,
        data: { visualContent: data, _status: 'draft' },
      })
      console.log(
        `${key} 초기 초안 이전: 제목·배너·목록 문구. 자동 발행하지 않습니다.`,
      )
    }
  }
} finally {
  await payload.destroy()
}
