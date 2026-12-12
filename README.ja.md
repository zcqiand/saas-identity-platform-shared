# SaaS マルチテナント・マルチアプリケーション ID プラットフォーム · 契約リポジトリ

[English](README.md) | [简体中文](README.zh-CN.md) | [繁體中文](README.zh-TW.md) | 日本語

SaaS マルチテナント・マルチアプリケーション ID プラットフォーム・ファミリー全体の契約の源流 —— TypeSpec を唯一の真実源とし、OpenAPI 3.1 と SQL DDL を生成します（ファミリー唯一の真実源）。

本リポジトリは『（書籍情報未定）』のケース（未定）の実行可能な付属プロジェクトであり、書籍本文コードブロックの **source of truth** です。

## クイックスタート

```bash
npm install       # 依存関係のインストール（@typespec/* は dev 依存）
npm run build     # tsp compile → emit:openapi のみ実行
npm test          # 全量テスト（Key 不要 / Docker 不要 / ネットワーク不要で実行可）
```

## 機能特性

- `tsp/*.tsp` 契約の真実源：API 層の契約（OpenAPI 3.1）は `tsp compile` が生成し、手書き yaml は禁止
- `sql/migrations/*.sql`：データベース DDL の真実源（Flyway スタイル、ADR-0007）
- 消費側：react / vue / nextjs / springboot / aspnetcore / msw の六リポジトリがそれぞれ言語固有の成果物を生成
- マルチテナント + マルチアプリケーション：tenant / user / role / app / menu / api-key / audit の契約ドメイン

## 技術スタック

| 技術 | バージョン |
| :--- | :--- |
| TypeSpec compiler | ^1.0.0 |
| @typespec/http | ^1.15.0 |
| @typespec/openapi3 | ^1.0.0 |
| TypeScript | ^5.7.0 |
| Vitest | ^2.1.0 |

> 依存バージョンは `version-lock.json` の `version_lock` と一致させており、lock 外のライブラリは導入しません。

## 関連書籍と章マッピング

| 章 | テーマ | 対応ソースファイル |
| :--- | :--- | :--- |
| （未定） | | |

## クイックリンク

- [CLAUDE.md](CLAUDE.md) — 開発規約とコーディング規範
- [系统架构.md](docs/ARCHITECTURE.md) — 構造 / 境界 / データフロー / 意思決定
- [功能规格.md](docs/functions/function-tree.md) — 機能名・説明・受け入れ基準
- [今後の開発計画](PLAN.md) — TODO とイテレーションの方針
- [更新履歴](CHANGELOG.md) — バージョンごとの変更記録
