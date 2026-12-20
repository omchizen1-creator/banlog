import type { Access, FieldAccess } from 'payload'

export const ROLES = ['admin', 'editor', 'writer'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = { id?: string | number; roles?: Role[] | null } | null | undefined

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  !!user && Array.isArray(user.roles) && user.roles.some((r) => roles.includes(r))

export const isAdmin: Access = ({ req: { user } }) => hasRole(user as MaybeUser, 'admin')
export const isAdminOrEditor: Access = ({ req: { user } }) => hasRole(user as MaybeUser, 'admin', 'editor')
export const isStaff: Access = ({ req: { user } }) => hasRole(user as MaybeUser, 'admin', 'editor', 'writer')
export const anyone: Access = () => true

export const adminFieldOnly: FieldAccess = ({ req: { user } }) => hasRole(user as MaybeUser, 'admin')
export const editorFieldOnly: FieldAccess = ({ req: { user } }) => hasRole(user as MaybeUser, 'admin', 'editor')
