// tests/seed-db-dev-guard.test.ts — seed-db CLI 对 *_dev 目标的护栏
// 2026-11-25 人批立项（saas_dev 空库二度事件）：TRUNCATE 全量重灌打在 dev 库上
// 是事故形状本身（TRUNCATE 已提交、灌库中断零落行）。护栏=纯函数
// assertDevGuard：库名 _dev 结尾且 SEED_DB_ALLOW_DEV=yes 缺席 → 抛错；
// _test 直放；仅 CLI 主路径消费，seedDatabase() 注入路径不受影响。

import { describe, it, expect, vi, afterEach } from "vitest";
// eslint-disable-next-line -- ESM 脚本无类型导入（.d.mts 已补声明）
import { assertDevGuard } from "../scripts/seed-db.mjs";

describe("seed-db CLI _dev 目标护栏（2026-11-25 人批）", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("目标 _test 直放，返回库名", () => {
    expect(
      assertDevGuard("postgresql://postgres:postgres@127.0.0.1:54321/saas_test", undefined),
    ).toBe("saas_test");
  });

  it("非 saas 前缀的 _dev 同样拦（护栏看后缀不看前缀）", () => {
    expect(() =>
      assertDevGuard("postgresql://postgres:postgres@127.0.0.1:54321/lab_dev", undefined),
    ).toThrow(/SEED_DB_ALLOW_DEV=yes/);
  });

  it("目标 _dev 且放行 env 缺席 → 抛错（错误含放行方式与背景）", () => {
    vi.stubEnv("SEED_DB_ALLOW_DEV", undefined);
    expect(() =>
      assertDevGuard("postgresql://postgres:postgres@127.0.0.1:54321/saas_dev", undefined),
    ).toThrow(/saas_dev/);
    expect(() =>
      assertDevGuard("postgresql://postgres:postgres@127.0.0.1:54321/saas_dev", undefined),
    ).toThrow(/SEED_DB_ALLOW_DEV=yes/);
  });

  it("目标 _dev + SEED_DB_ALLOW_DEV=yes → 放行", () => {
    expect(
      assertDevGuard("postgresql://postgres:postgres@127.0.0.1:54321/saas_dev", "yes"),
    ).toBe("saas_dev");
  });

  it("放行值非 yes（1/true/YES/空串）不算放行", () => {
    for (const notYes of ["1", "true", "YES", ""]) {
      expect(() =>
        assertDevGuard("postgresql://postgres:postgres@127.0.0.1:54321/saas_dev", notYes),
      ).toThrow(/SEED_DB_ALLOW_DEV=yes/);
    }
  });

  it("env 默认值通道：SEED_DB_ALLOW_DEV=yes 时第二参缺席也放行", () => {
    vi.stubEnv("SEED_DB_ALLOW_DEV", "yes");
    expect(
      assertDevGuard("postgresql://postgres:postgres@127.0.0.1:54321/saas_dev"),
    ).toBe("saas_dev");
  });

  it("env 默认值通道：env 设了非 yes 仍拦", () => {
    vi.stubEnv("SEED_DB_ALLOW_DEV", "1");
    expect(() =>
      assertDevGuard("postgresql://postgres:postgres@127.0.0.1:54321/saas_dev"),
    ).toThrow(/SEED_DB_ALLOW_DEV=yes/);
  });

  it("非法 URL fail-fast（不静默放过）", () => {
    expect(() => assertDevGuard("not-a-url", undefined)).toThrow(/postgresql:\/\//);
  });
});
