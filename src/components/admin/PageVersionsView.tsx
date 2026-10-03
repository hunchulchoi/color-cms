import Link from 'next/link'
import type { DocumentViewServerProps } from 'payload'
import { formatAdminDate } from '@/lib/admin-date'
import './page-version.css'

export async function PageVersionsView({
  initPageResult,
}: DocumentViewServerProps) {
  const { req, docID } = initPageResult
  const page = await req.payload.findByID({
    collection: 'pages',
    id: Number(docID),
    draft: true,
    overrideAccess: false,
    req,
  })
  const versions = await req.payload.findVersions({
    collection: 'pages',
    where: { parent: { equals: docID } },
    depth: 0,
    sort: '-updatedAt',
    limit: 20,
    overrideAccess: false,
    req,
  })
  return (
    <main className="page-version-details">
      <Link href={`/admin/collections/pages/${docID}`}>← 시각 편집으로</Link>
      <h1>{page.title} · 변경 이력</h1>
      <p>
        최근 20개 버전을 보관합니다. 모든 시각은 한국 표준시(KST)입니다. 이전
        내용은 초안으로 복원하며 현재 공개 페이지는 유지합니다.
      </p>
      <table className="page-version-list">
        <thead>
          <tr>
            <th>저장 시각 (KST)</th>
            <th>페이지 제목</th>
            <th>저장 당시 상태</th>
          </tr>
        </thead>
        <tbody>
          {versions.docs.map((version) => (
            <tr key={version.id}>
              <td>
                <Link
                  href={`/admin/collections/pages/${docID}/versions/${version.id}`}
                >
                  {formatAdminDate(version.updatedAt)}
                </Link>
              </td>
              <td>{version.version.title}</td>
              <td>
                {version.version._status === 'published' ? '발행' : '초안'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}
