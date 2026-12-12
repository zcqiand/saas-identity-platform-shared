# SaaS 多租戶多應用身份平臺 · 契約倉

[English](README.md) | [简体中文](README.zh-CN.md) | 繁體中文 | [日本語](README.ja.md)

SaaS 多租戶多應用身份平臺全家族的契約源頭 —— TypeSpec 真源，產出 OpenAPI 3.1 與 SQL DDL（家族唯一真源）。

本倉為《（書稿資訊待補）》案例（待補）的可執行配套工程，是書稿程式碼塊的 **source of truth**。

## 快速開始

```bash
npm install       # 安装依赖（@typespec/* dev）
npm run build     # tsp compile → 只跑 emit:openapi
npm test          # 全量测试（无 Key / 无 Docker / 无网可跑）
```

## 功能特性

- `tsp/*.tsp` 契約真源：API 層契約（OpenAPI 3.1）由 `tsp compile` 生成，禁止手寫 yaml
- `sql/migrations/*.sql`：資料庫 DDL 真源（Flyway 風格，ADR-0007）
- 消費方：react / vue / nextjs / springboot / aspnetcore / msw 六倉各自 generate 語言專屬產物
- 多租戶 + 多應用：tenant / user / role / app / menu / api-key / audit 契約域

## 技術棧

| 技術 | 版本 |
| :--- | :--- |
| TypeSpec compiler | ^1.0.0 |
| @typespec/http | ^1.15.0 |
| @typespec/openapi3 | ^1.0.0 |
| TypeScript | ^5.7.0 |
| Vitest | ^2.1.0 |

> 依賴版本與 `version-lock.json` 的 `version_lock` 一致，不引入 lock 外的庫。

## 配套書籍及章節對映

| 章 | 主題 | 對應原始檔 |
| :--- | :--- | :--- |
| （待補） | | |

## 快速連結

- [CLAUDE.md](CLAUDE.md) — 開發約定與編碼規範
- [系統架構.md](docs/ARCHITECTURE.md) — 結構 / 邊界 / 資料流 / 決策
- [功能規格.md](docs/functions/function-tree.md) — 功能名稱、描述與驗收標準
- [未來開發計劃](PLAN.md) — 待辦與迭代方向
- [更新日誌](CHANGELOG.md) — 版本變更記錄
