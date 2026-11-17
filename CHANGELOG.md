# CHANGELOG — saas-identity-platform-shared

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。


## [Unreleased]

- chore(seeds): **REQ-2026-042 T1 基础数据菜单洗链**（dfd7f09）——sys_menu 基础数据组九项
  重排（型号/规格/等级/牌号/报告名称/样品界面/参数界面/计算方法/技术要求）+ 新增样品界面
  028 行（path=specimen-interfaces，sortOrder=6）+ 计算方法 path 旧→新路由对齐
  （inspection-calculation-rules→inspection-calculation-methods）+ sys_role_menu admin
  角色追加 028（27→28）。saas_dev 重浇 + 探针六项 PASS。兄弟仓同步清单：
  lab-management-system-shared（T2.5 码表清洗）/ lab-management-system-nextjs（T3 维护页）。

- chore(rename): 系统显示名统一（suite 全家族批）——「实验室管理系统」→「建筑工程实验室管理系统」；「身份平台」名称位（标题/品牌/包描述/UI 标签）→「SaaS 多租户多应用身份平台」，行文短称保留。同批兄弟仓同节奏提交。

## [0.2.13] — 2026-08-27

- 初始化台账：契约仓：TypeSpec 真源，产出 OpenAPI 3.1 + SQL DDL。历史变更见 git log 与 `.state/session.json`。
