// scripts/seed-db.d.mts — seed-db.mjs 的手写类型声明（消 tsc TS7016；lab 侧同款）。
// .mjs 本体不被 tsc include（tsconfig 只收 *.ts），声明与实现需人工同步。

export interface SeedTenant {
  id: string;
  tenantKey: string;
  name: string;
  status: number | string;
  createdAt: string;
  updatedAt: string;
}

export interface SeedUser {
  id: string;
  username: string;
  email?: string | null;
  status: number | string;
  createdAt: string;
  updatedAt: string;
}

export interface SeedRole {
  id: string;
  tenantId: string;
  /** 缺失或不在 apps 集合 → 该行 fail-safe skip（ADR-0019） */
  clientId?: string;
  roleCode: string;
  roleName: string;
  description?: string | null;
  isPreset?: boolean;
  status?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SeedMembership {
  id: string;
  tenantId: string;
  userId: string;
  status: number | string;
  roleIds?: string[];
  joinedAt: string;
}

export interface SeedApp {
  id: string;
  clientId: string;
  clientSecret?: string;
  clientName?: string;
  grantTypes?: string[];
  redirectUris?: string[];
  scopes?: string[];
  isFirstParty?: boolean;
  status: number | string;
  createdAt: string;
  updatedAt: string;
}

export interface SeedMenu {
  id: string;
  clientId: string;
  parentId?: string | null;
  title: string;
  type: string;
  path?: string | null;
  icon?: string | null;
  sortOrder?: number;
  createdAt: string;
}

export interface SeedRoleMenuGrant {
  roleId: string;
  menuIds?: string[];
}

export interface SeedSet {
  tenants: SeedTenant[];
  users: SeedUser[];
  roles: SeedRole[];
  memberships: SeedMembership[];
  apps: SeedApp[];
  menus: SeedMenu[];
  roleMenuGrants: SeedRoleMenuGrant[];
}

export interface SeedSummary {
  tenant: number;
  oauth_client: number;
  sys_user: number;
  sys_role: number;
  /** clientId 缺失/不在 apps 集合被 skip 的 sys_role 行数（ADR-0019 fail-safe skip） */
  sys_role_skipped: number;
  tenant_member: number;
  tenant_member_role: number;
  tenant_application: number;
  /** 实际落库的 sys_menu 行数（fail-safe skip 不计入） */
  sys_menu: number;
  /** clientId 查不到对应 app 被 skip 的菜单行数（ADR-0019 fail-safe skip） */
  sys_menu_skipped: number;
  sys_role_menu: number;
}

/** 最小 client 结构（pg Client 的 query 子集，避免对 pg 类型的依赖） */
export interface SeedDbClient {
  query(sql: string, values?: unknown[]): Promise<unknown>;
}

/**
 * 灌库主体：TRUNCATE 后按 FK 顺序灌入，返回摘要计数。
 * clientId 查不到对应 app 的菜单行 fail-safe skip（不落库、计入 sys_menu_skipped）。
 */
export function seedDatabase(
  client: SeedDbClient,
  seeds: SeedSet,
): Promise<SeedSummary>;

/**
 * _dev 目标护栏（2026-11-25 人批立项，saas_dev 空库二度事件）：
 * 库名 *_dev 结尾且放行值非逐字 "yes"（缺省读 env SEED_DB_ALLOW_DEV）→ 抛错；
 * *_test 直放。仅 CLI 主路径（main）消费；seedDatabase() 注入路径不经过本函数。
 * 返回解析出的库名。
 */
export function assertDevGuard(databaseUrl: string, allowDev?: string): string;

/**
 * tenant 域两态正典映射（2026-12-05 人裁）：tenant 表 status smallint
 * 只有 1=active(启用) / 0=suspended(停用)；数字透传。
 * 不复用 ADR-0032 四值通用映射（sys_user/tenant_member 域专用）。
 */
export function tenantStatusToSmallint(status: number | string): number;

/**
 * i18n 种子分流判定（2026-12-28 人裁 B 案）：目标库名 *_test 结尾 → false（只灌 base）；
 * dev/prod → true（seeds-i18n 副本行按表追加）。无库名段抛错（禁兜底）。
 */
export function shouldIncludeI18n(databaseUrl: string): boolean;

/**
 * seeds-i18n 副本行按表追加到 base 种子集之后（不就地污染入参）；
 * i18n 出现 base 没有的键 = 表名拼错，抛错。
 */
export function mergeI18nRows<T extends Record<string, unknown[]>>(
  base: T,
  i18n: Record<string, unknown[]>,
): T;

/**
 * 读 seeds-i18n 目录为副本行集（键=I18N_FILE_TO_KEY 映射）；manifest.json
 * 溯源件放行，未知 .json fail-fast 抛错。dir 可注入供测试。
 */
export function loadI18nSeedSet(
  dir?: string,
): Record<string, unknown[]> | null;
