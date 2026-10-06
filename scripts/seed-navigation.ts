import { createLocalReq, getPayload } from 'payload'
import config from '../src/payload.config'
import { DEFAULT_NAVIGATION } from '../src/lib/navigation-model'

const payload = await getPayload({ config })
try {
  const current = await payload.findGlobal({
    slug: 'navigation',
    depth: 0,
    draft: true,
  })
  if (current.id) console.log('상단 메뉴 유지: 기존 내용을 덮어쓰지 않습니다.')
  else {
    const req = await createLocalReq(
      { context: { disableRevalidation: true } },
      payload,
    )
    await payload.updateGlobal({
      slug: 'navigation',
      req,
      data: { ...DEFAULT_NAVIGATION, _status: 'published' },
    })
    console.log('상단 메뉴 초기값 적용: 기존 메뉴와 주요 버튼 유지')
  }
} finally {
  await payload.destroy()
}
