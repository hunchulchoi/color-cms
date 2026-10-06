import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('admin login exposes one-click demo login only when demo login is enabled', async () => {
  const config = await readFile('src/payload.config.ts', 'utf8')
  const button = await readFile(
    'src/components/admin/DemoLoginButton.tsx',
    'utf8',
  )
  const compose = await readFile('compose.yaml', 'utf8')

  assert.match(config, /beforeLogin:\s*\[.*DemoLoginButton/s)
  assert.match(button, /demoLoginEnabled\(\)/)
  assert.match(button, /href="\/demo-login"/)
  assert.match(button, /데모 계정으로 바로 로그인/)
  assert.match(compose, /ENABLE_DEMO_LOGIN:\s*\$\{ENABLE_DEMO_LOGIN:-true\}/)
  assert.match(
    compose,
    /DEMO_ADMIN_EMAIL:\s*\$\{DEMO_ADMIN_EMAIL:-demo@colorarchive\.local\}/,
  )
  assert.match(
    compose,
    /DEMO_ADMIN_PASSWORD:\s*\$\{DEMO_ADMIN_PASSWORD:-demo1234\}/,
  )
})
