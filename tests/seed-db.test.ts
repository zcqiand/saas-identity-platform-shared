// tests/seed-db.test.ts — saas seed-db.mjs 契约。
// 连库 fail-fast 约定与 lab 侧同款；集成段连真库（调用方 export DATABASE_URL，
// postgresql:// 形态；migrate 另需 PG_* 五件套 —— drizzle.config.ts fail-fast）。
// saas 语义：TRUNCATE 重灌（非 lab 的 upsert），断言「灌后行数 = 种子行数」。
import { describe, it, expect, beforeAll } from "vitest";
import { spawnSync, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { seedDatabase, tenantStatusToSmallint, shouldIncludeI18n, mergeI18nRows } from "../scripts/seed-db.mjs";
import type { SeedMenu, SeedRole, SeedSet } from "../scripts/seed-db.d.mts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SHARED_ROOT = resolve(__dirname, "..");
const require = createRequire(resolve(SHARED_ROOT, "package.json"));

describe("seed-db 契约", () => {
  it("无 DATABASE_URL 时 fail-fast：退出码 1 且 stderr 带指引", () => {
    // spawnSync（非 execFileSync）：脚本 process.exit(1)，非零退出必须断 status 而非靠抛异常
    const r = spawnSync(process.execPath, ["scripts/seed-db.mjs"], {
      cwd: SHARED_ROOT,
      env: { ...process.env, DATABASE_URL: "" },
      encoding: "utf8",
    });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("DATABASE_URL");
  });
});

// tenant 域两态正典（2026-12-05 人裁，ADR 见 docs/adr/ 同批新档）：tenant 表
// status smallint 只有两态 1=active(启用) / 0=suspended(停用)——灌库映射 tenant
// 专用化，与通用 statusToSmallint（ADR-0032 四值，sys_user/tenant_member 域）
// 分离。种子 JSON 字符串语义不变（"active"/"suspended"）。
describe("tenantStatusToSmallint 两态正典（2026-12-05 人裁）", () => {
  it("suspended→0，active→1，数字透传（oauth_client 同款 roundtrip 形状）", () => {
    expect(tenantStatusToSmallint("suspended")).toBe(0);
    expect(tenantStatusToSmallint("active")).toBe(1);
    expect(tenantStatusToSmallint(1)).toBe(1);
    expect(tenantStatusToSmallint(0)).toBe(0);
  });

  it("种子契约锚：tenant.json initech=suspended 灌库后必为 0、acme 必为 1", () => {
    const tenants = require("./seeds/tenant.json") as Array<{
      tenantKey: string;
      status: string;
    }>;
    const initech = tenants.find((t) => t.tenantKey === "initech");
    const acme = tenants.find((t) => t.tenantKey === "acme");
    expect(initech).toBeTruthy();
    expect(acme).toBeTruthy();
    expect(tenantStatusToSmallint(initech!.status)).toBe(0);
    expect(tenantStatusToSmallint(acme!.status)).toBe(1);
  });
});

describe.skipIf(!process.env.DATABASE_URL)("seed-db 集成（saas_dev）", () => {
  // 共享灌库：一次 migrate + seed，多个断言 it 复用（勿每 it 重灌）。
  // 超时 300s：migrate（远程 PG drizzle-kit）+ TRUNCATE 重灌逐行 INSERT round-trip，
  // 全局默认 10s 恒假红（lab 侧同款教训）
  let seedOut = "";
  beforeAll(async () => {
    execFileSync(process.execPath, ["scripts/migrate-db.mjs"], {
      cwd: SHARED_ROOT, env: process.env,
    });
    seedOut = execFileSync(process.execPath, ["scripts/seed-db.mjs"], {
      cwd: SHARED_ROOT, env: process.env, encoding: "utf8",
    });
  }, 300_000);

  async function queryOne(sql: string, values: unknown[] = []): Promise<number> {
    const pg = require("pg");
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      const { rows } = await client.query(sql, values);
      return rows[0].n as number;
    } finally {
      await client.end();
    }
  }

  it(
    "migrate + seed 后 oauth_client 行数 = 种子行数",
    { timeout: 60_000 },
    async () => {
      expect(seedOut).toContain("灌库完成");
      // createRequire 锚在 <shared>/package.json，相对路径从 shared 根解析（brief 原文 ../ 是笔误）
      const seeds = require("./seeds/oauth_client.json") as unknown[];
      const n = await queryOne("SELECT count(*)::int AS n FROM oauth_client");
      expect(n).toBe(seeds.length);
    },
  );

  it(
    "sys_menu 行数 = 种子行数；sys_role_menu 补齐行存在且全部落在 DEFAULT client",
    { timeout: 60_000 },
    async () => {
      const menus = require("./seeds/sys_menu.json") as Array<{ id: string; clientId: string }>;
      const menuCount = await queryOne("SELECT count(*)::int AS n FROM sys_menu");
      expect(menuCount).toBe(menus.length);

      const clients = require("./seeds/oauth_client.json") as Array<{ id: string; clientId: string }>;
      const clientCodeById = new Map(clients.map((c) => [c.id, c.clientId]));
      const roles = require("./seeds/sys_role.json") as Array<{ id: string; roleCode: string }>;
      const grants = require("./seeds/sys_role_menu.json") as Array<{
        roleId: string;
        menuIds?: string[];
      }>;

      const fixtureRows = grants.reduce((s, g) => s + (g.menuIds ?? []).length, 0);
      const grantedRoleIds = new Set(grants.map((g) => g.roleId));
      const extraRoles = roles.filter(
        (r) => !grantedRoleIds.has(r.id) && r.roleCode === "admin",
      );
      const defaultMenuCount = menus.filter(
        (m) => clientCodeById.get(m.clientId) === "lab-management",
      ).length;

      const total = await queryOne("SELECT count(*)::int AS n FROM sys_role_menu");
      // 精确行数：fixture 拆行 + 补齐（非 admin-clear 角色 × DEFAULT client 全部菜单）。
      // 双键死代码形态恒 0 补齐 → total === fixtureRows；半修（只改 r.roleCode 不改
      // m.clientId，走 ?? DEFAULT_CLIENT_ID 恒放行）→ erp/crm 菜单也被错挂 → 超额。
      expect(total).toBe(fixtureRows + extraRoles.length * defaultMenuCount);

      // 挂载正确性：补齐角色的行必须全部落在 DEFAULT client（lab-management）的菜单上
      const misplaced = await queryOne(
        `SELECT count(*)::int AS n
           FROM sys_role_menu rm
           JOIN sys_menu m ON m.id = rm.menu_id
          WHERE rm.role_id = ANY($1) AND m.client_id <> $2`,
        [extraRoles.map((r) => r.id), "lab-management"],
      );
      expect(misplaced).toBe(0);
    },
  );

  it(
    "sys_menu / sys_role fail-safe skip：clientId 查不到 app 的行不落库，摘要计数反映 skip（ADR-0019）",
    { timeout: 60_000 },
    async () => {
      const menus = require("./seeds/sys_menu.json") as SeedMenu[];
      const roles = require("./seeds/sys_role.json") as SeedRole[];
      const seeds = {
        tenants: require("./seeds/tenant.json"),
        users: require("./seeds/sys_user.json"),
        memberships: require("./seeds/tenant_member.json"),
        apps: require("./seeds/oauth_client.json"),
        roleMenuGrants: require("./seeds/sys_role_menu.json"),
      } as Omit<SeedSet, "menus" | "roles">;

      // 注入毒行：clientId 指向 apps 集合里不存在的 app。
      // 旧行为（?? DEFAULT_CLIENT_ID 兜底）会把它静默存成 'lab-management'。
      const orphanMenu: SeedMenu = {
        ...menus[0],
        id: "00000000-0000-0000-0000-00000000d001",
        clientId: "00000000-0000-0000-0000-ffffffffffff",
      };
      const seededMenus = [...menus, orphanMenu];
      // sys_role 毒行 ×2：clientId 不在 apps 集合 / clientId 缺失，两条路径都锁
      const orphanRoleUnknown: SeedRole = {
        ...roles[0],
        id: "00000000-0000-0000-0000-00000000d002",
        clientId: "no-such-app",
      };
      const orphanRoleMissing: SeedRole = {
        ...roles[0],
        id: "00000000-0000-0000-0000-00000000d003",
      };
      delete (orphanRoleMissing as Partial<SeedRole>).clientId;
      const seededRoles = [...roles, orphanRoleUnknown, orphanRoleMissing];

      const pg = require("pg");
      const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
      await client.connect();
      try {
        const summary = await seedDatabase(client, {
          ...seeds, menus: seededMenus, roles: seededRoles,
        });

        // 摘要计数：毒行全部 skip，落库计数 = 种子行数
        expect(summary.sys_menu_skipped).toBe(1);
        expect(summary.sys_menu).toBe(menus.length);
        expect(summary.sys_role_skipped).toBe(2);
        expect(summary.sys_role).toBe(roles.length);

        // 不落库：毒行 id 都不在对应表
        const orphanMenuRows = await client.query(
          "SELECT count(*)::int AS n FROM sys_menu WHERE id = $1",
          [orphanMenu.id],
        );
        expect(orphanMenuRows.rows[0].n).toBe(0);
        const orphanRoleRows = await client.query(
          "SELECT count(*)::int AS n FROM sys_role WHERE id = ANY($1)",
          [[orphanRoleUnknown.id, orphanRoleMissing.id]],
        );
        expect(orphanRoleRows.rows[0].n).toBe(0);
        const menuTotal = await client.query(
          "SELECT count(*)::int AS n FROM sys_menu",
        );
        expect(menuTotal.rows[0].n).toBe(menus.length);
        const roleTotal = await client.query(
          "SELECT count(*)::int AS n FROM sys_role",
        );
        expect(roleTotal.rows[0].n).toBe(roles.length);

        // 旁证：两表落库行的 client_id 都来自 apps 集合的 clientId（无字面量污染）
        const clientIds = new Set(
          (seeds.apps as Array<{ clientId: string }>).map((a) => a.clientId),
        );
        for (const sql of [
          "SELECT DISTINCT client_id AS cid FROM sys_menu",
          "SELECT DISTINCT client_id AS cid FROM sys_role",
        ]) {
          const alien = await client.query(sql);
          for (const row of alien.rows as Array<{ cid: string }>) {
            expect(clientIds.has(row.cid)).toBe(true);
          }
        }
      } finally {
        await client.end();
      }
    },
  );
});

// i18n 种子分文件（2026-12-28 人裁 B 案）：语言副本行住 seeds-i18n/，seeds/ 保持
// base 口径（护栏/CI/CT 数据面确定性不变）。灌库合并规则：目标库非 *_test 才加灌
// （saas_dev/saas_prod 演示库吃 i18n 副本；saas_test 只灌 base）。
describe("seed-db i18n 合并契约（2026-12-28 B 案）", () => {
  it("shouldIncludeI18n：_test 库 false，dev/prod true，库段带 query string 同判", () => {
    expect(shouldIncludeI18n("postgresql://postgres:postgres@127.0.0.1:54321/saas_test")).toBe(false);
    expect(shouldIncludeI18n("postgresql://postgres:postgres@127.0.0.1:54321/saas_test?sslmode=disable")).toBe(false);
    expect(shouldIncludeI18n("postgresql://postgres:postgres@127.0.0.1:54321/saas_dev")).toBe(true);
    expect(shouldIncludeI18n("postgresql://postgres:postgres@100.79.128.25:5432/saas_prod")).toBe(true);
  });

  it("shouldIncludeI18n：无库名段 fail-fast 抛错（禁兜底）", () => {
    expect(() => shouldIncludeI18n("postgresql://postgres:postgres@127.0.0.1:54321/")).toThrow();
  });

  it("mergeI18nRows：i18n 行按表追加到 base 之后，base 行不动", () => {
    const base = { tenants: [{ tenantKey: "acme" }], menus: [{ id: "m1" }] };
    const i18n = { tenants: [{ tenantKey: "acme-en" }, { tenantKey: "acme-ja" }], menus: [{ id: "m1-en" }] };
    const merged = mergeI18nRows(base, i18n);
    expect(merged.tenants.map((t: { tenantKey: string }) => t.tenantKey)).toEqual(["acme", "acme-en", "acme-ja"]);
    expect(merged.menus).toHaveLength(2);
    expect(base.tenants).toHaveLength(1); // 入参不被就地污染
  });

  it("mergeI18nRows：i18n 出现 base 没有的表名 fail-fast 抛错（表名拼错即炸）", () => {
    expect(() => mergeI18nRows({ tenants: [] }, { tenatns: [] })).toThrow();
  });

  it("loadI18nSeedSet：manifest.json 溯源件放行不炸，未知 .json 仍 fail-fast（2026-12-28 saas_dev 灌库实付）", async () => {
    const { loadI18nSeedSet } = await import("../scripts/seed-db.mjs");
    const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const dir = mkdtempSync(join(tmpdir(), "i18n-seed-"));
    try {
      writeFileSync(join(dir, "manifest.json"), '{"note":"provenance"}', "utf8");
      writeFileSync(join(dir, "tenant.json"), JSON.stringify([{ tenantKey: "acme-en" }]), "utf8");
      const set = loadI18nSeedSet(dir) as Record<string, unknown> | null;
      expect(set).not.toBeNull();
      expect(set!.tenants).toEqual([{ tenantKey: "acme-en" }]);
      writeFileSync(join(dir, "unknown_table.json"), "[]", "utf8");
      expect(() => loadI18nSeedSet(dir)).toThrow(/未知文件/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
