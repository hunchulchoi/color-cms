import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { ko } from '@payloadcms/translations/languages/ko'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { migrations } from './migrations'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { PostCategories } from './collections/PostCategories'
import { Dictionary } from './collections/Dictionary'
import { QuizQuestions, QuizRules } from './collections/Quiz'
import { Galleries, GalleryCategories } from './collections/Galleries'
import { SiteSettings } from './globals/SiteSettings'
import { Navigation } from './globals/Navigation'
import { FooterSettings } from './globals/FooterSettings'

const dirname = path.dirname(fileURLToPath(import.meta.url))
function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  return value
}
export default buildConfig({
  secret: required('PAYLOAD_SECRET'),
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://127.0.0.1:3100',
  admin: {
    user: 'users',
    components: {
      beforeLogin: ['/components/admin/DemoLoginButton#DemoLoginButton'],
      beforeDashboard: ['/components/admin/AdminQuickStart#AdminQuickStart'],
    },
    timezones: {
      defaultTimezone: 'Asia/Seoul',
      supportedTimezones: [{ label: '한국 표준시 (KST)', value: 'Asia/Seoul' }],
    },
    importMap: { baseDir: dirname },
    meta: {
      title: '색의 기록 관리자',
      titleSuffix: '· 색의 기록',
      description: '색의 기록 콘텐츠를 관리하는 관리자 화면입니다.',
      openGraph: {
        title: '색의 기록 관리자',
        description: '색의 기록 콘텐츠를 관리하는 관리자 화면입니다.',
        siteName: '색의 기록',
      },
    },
  },
  i18n: { supportedLanguages: { ko }, fallbackLanguage: 'ko' },
  collections: [
    Users,
    Media,
    Pages,
    PostCategories,
    Dictionary,
    QuizQuestions,
    QuizRules,
    GalleryCategories,
    Galleries,
  ],
  editor: lexicalEditor(),
  globals: [SiteSettings, Navigation, FooterSettings],
  db: postgresAdapter({
    pool: { connectionString: required('DATABASE_URL') },
    prodMigrations: migrations,
    push:
      process.env.NODE_ENV !== 'production' &&
      process.env.PAYLOAD_DB_PUSH === 'true',
  }),
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  plugins: [
    s3Storage({
      collections: { media: true },
      bucket: required('S3_BUCKET'),
      config: {
        endpoint: required('S3_ENDPOINT'),
        region: process.env.S3_REGION || 'us-east-1',
        forcePathStyle: true,
        credentials: {
          accessKeyId: required('S3_ACCESS_KEY_ID'),
          secretAccessKey: required('S3_SECRET_ACCESS_KEY'),
        },
      },
    }),
  ],
})
