import type { Access } from 'payload'
export const authenticated: Access = ({ req }) => Boolean(req.user)
export const published: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }
export const contentAccess = {
  read: published,
  create: authenticated,
  update: authenticated,
  delete: authenticated,
  readVersions: authenticated,
}
