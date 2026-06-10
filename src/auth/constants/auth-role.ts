export const AUTH_ROLE = {
  VCS_ADMIN: 'VCS_Admin',
  COMPANY_ADMIN: 'Company_Admin',
} as const;

export type AuthRole = (typeof AUTH_ROLE)[keyof typeof AUTH_ROLE];
