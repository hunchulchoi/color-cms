import { NextResponse } from 'next/server'
import { cms } from '@/lib/content'
import { demoLoginEnabled } from '@/lib/footer-model'
export const dynamic = 'force-dynamic'
export async function GET(request: Request) {
  if (!demoLoginEnabled())
    return NextResponse.json(
      { error: '사용할 수 없는 기능입니다.' },
      { status: 404 },
    )
  const payload = await cms()
  const response = new NextResponse(null, {
    status: 303,
    headers: { location: '/admin' },
  })
  try {
    const login = await payload.login({
      collection: 'users',
      data: {
        email: process.env.DEMO_ADMIN_EMAIL!,
        password: process.env.DEMO_ADMIN_PASSWORD!,
      },
    })
    if (login.token) {
      response.cookies.set('payload-token', login.token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: request.url.startsWith('https:'),
        path: '/',
        expires: login.exp ? login.exp * 1000 : undefined,
      })
    }
  } catch {
    // 데모 계정이 없으면 일반 로그인 화면으로 이동한다.
  }
  return response
}
