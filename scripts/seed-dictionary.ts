import { createLocalReq, getPayload } from 'payload'
import config from '../src/payload.config'
import { createVisualConfig } from '../src/lib/visual/config'
import { upgradeDictionaryDraft } from '../src/lib/visual/dictionary-data'
const payload = await getPayload({ config })
try {
  const result = await payload.find({
    collection: 'pages',
    draft: true,
    depth: 0,
    limit: 1,
    where: { systemKey: { equals: 'dictionary' } },
  })
  const page = result.docs[0]
  if (!page) throw new Error('먼저 seed:screens로 기능 화면 초안을 생성하세요.')
  const data = upgradeDictionaryDraft(
    page,
    createVisualConfig().components.Hero.defaultProps!,
  )
  if (!data)
    console.log('사전 유지: 편집 또는 발행된 내용은 덮어쓰지 않습니다.')
  else {
    const req = await createLocalReq(
      { context: { disableRevalidation: true } },
      payload,
    )
    await payload.update({
      collection: 'pages',
      id: page.id,
      req,
      draft: true,
      data: { visualContent: data, _status: 'draft' },
    })
    console.log(
      '사전 초기 초안 이전: 제목·배너·검색·상세 문구. 자동 발행하지 않습니다.',
    )
  }
} finally {
  await payload.destroy()
}
