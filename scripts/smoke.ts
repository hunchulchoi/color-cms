import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'

const baseURL = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3100'
const payload = await getPayload({ config })
const email = `smoke-${randomBytes(8).toString('hex')}@example.test`
const password = randomBytes(24).toString('hex')
let userID: number | undefined
let mediaID: number | undefined
try {
  const user = await payload.create({
    collection: 'users',
    data: { email, password },
  })
  userID = user.id
  const home = await fetch(baseURL)
  assert.equal(home.status, 200)
  assert.match(await home.text(), /모든 색에는/)
  assert.equal((await fetch(`${baseURL}/admin`)).status, 200)
  const login = await fetch(`${baseURL}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  assert.equal(login.status, 200)
  const { token } = await login.json()
  const headers = { Authorization: `JWT ${token}` }
  assert.equal((await fetch(`${baseURL}/api/users`)).status, 403)
  assert.equal(
    (
      await fetch(`${baseURL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: `blocked-${email}`, password }),
      })
    ).status,
    403,
  )
  const image = await sharp({
    create: { width: 640, height: 480, channels: 3, background: '#8d9c86' },
  })
    .png()
    .toBuffer()
  const form = new FormData()
  form.set('_payload', JSON.stringify({ alt: '통합 검증 이미지' }))
  form.set(
    'file',
    new Blob([new Uint8Array(image)], { type: 'image/png' }),
    'smoke.png',
  )
  assert.equal(
    (await fetch(`${baseURL}/api/media`, { method: 'POST', body: form }))
      .status,
    403,
  )
  const upload = await fetch(`${baseURL}/api/media`, {
    method: 'POST',
    headers,
    body: form,
  })
  assert.equal(upload.status, 201)
  const { doc } = await upload.json()
  mediaID = doc.id
  const original = await fetch(new URL(new URL(doc.url).pathname, baseURL))
  assert.equal(original.status, 200)
  assert.equal(original.headers.get('content-type'), 'image/png')
  assert.equal(doc.sizes.thumbnail.mimeType, 'image/webp')
  const thumbnail = await fetch(
    new URL(new URL(doc.sizes.thumbnail.url).pathname, baseURL),
  )
  assert.equal(thumbnail.status, 200)
  assert.equal(thumbnail.headers.get('content-type'), 'image/webp')
  const logout = await fetch(`${baseURL}/api/users/logout`, {
    method: 'POST',
    headers,
  })
  assert.equal(logout.status, 200)
  console.log(
    'PASS: home, admin, login/logout, anonymous access, MinIO upload, original and WebP delivery',
  )
} finally {
  if (mediaID !== undefined)
    await payload.delete({ collection: 'media', id: mediaID })
  if (userID !== undefined)
    await payload.delete({ collection: 'users', id: userID })
  await payload.destroy()
}
