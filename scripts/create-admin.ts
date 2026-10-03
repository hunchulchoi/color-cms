import { randomBytes } from 'node:crypto'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
try {
  const { totalDocs } = await payload.count({ collection: 'users' })
  if (totalDocs > 0) {
    console.log(`Admin already exists (${totalDocs} user(s)). No changes made.`)
  } else {
    const email = process.env.ADMIN_EMAIL || 'admin@colorarchive.local'
    const password =
      process.env.ADMIN_PASSWORD || randomBytes(12).toString('base64url')
    await payload.create({
      collection: 'users',
      data: { email, password, name: '관리자' },
    })
    console.log(`Created first admin: ${email}`)
    if (!process.env.ADMIN_PASSWORD)
      console.log(`Initial password: ${password}`)
  }
} finally {
  await payload.destroy()
}
