import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
try {
  const email = process.env.DEMO_ADMIN_EMAIL || 'demo@colorarchive.local'
  const password = process.env.DEMO_ADMIN_PASSWORD || 'demo1234'
  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
  })
  if (existing.docs.length) {
    await payload.update({
      collection: 'users',
      id: existing.docs[0].id,
      data: { password, name: '데모 관리자' },
    })
    console.log(`Updated demo admin: ${email}`)
  } else {
    await payload.create({
      collection: 'users',
      data: { email, password, name: '데모 관리자' },
    })
    console.log(`Created demo admin: ${email}`)
  }
} finally {
  await payload.destroy()
}
