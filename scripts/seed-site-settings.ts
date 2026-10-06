import { createLocalReq, getPayload } from 'payload'
import config from '../src/payload.config'
import { DEFAULT_SITE_SETTINGS } from '../src/lib/site-settings'

const payload = await getPayload({ config })
try {
  const current = await payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
    draft: true,
  })
  if (current.id)
    console.log('사이트 공통 설정 유지: 기존 내용을 덮어쓰지 않습니다.')
  else {
    const req = await createLocalReq(
      { context: { disableRevalidation: true } },
      payload,
    )
    await payload.updateGlobal({
      slug: 'site-settings',
      req,
      data: { ...DEFAULT_SITE_SETTINGS, _status: 'published' },
    })
    console.log('사이트 공통 설정 초기값 적용: 기존 브랜드·디자인 유지')
  }
} finally {
  await payload.destroy()
}
