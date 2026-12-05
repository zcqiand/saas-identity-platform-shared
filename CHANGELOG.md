# CHANGELOG — saas-identity-platform-shared

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。


## [Unreleased]

- fix(scripts): **tenant 域两态正典——灌库映射 tenant 专用化**（2026-12-05 人裁，
  suite ADR-0057；react 镜像批终审引信：nextjs 2=suspended 与灌库 initech=3 错位
  致停用租户线上呈启用，家族三套映射并存病谱见 ADR）——seed-db.mjs 新增导出
  `tenantStatusToSmallint`（suspended→0 / active→1 / 数字透传），tenant 行灌库
  改走专用映射；通用 `statusToSmallint`（ADR-0032 四值）只服务 oauth_client
  透传/sys_user/tenant_member，不受波及。tests/seed-db.test.ts 新增两态正典
  单元段（含种子契约锚 initech→0 / acme→1）。种子 JSON 字符串语义不变；重浇
  双库后库面只剩 0/1。兄弟仓同步清单：nextjs / contract-test / springboot /
  fastapi / rails / laravel / aspnetcore / django（同批全家族两态收敛）。

- fix(tsp): **L5.inventory 注释级 fn-ID 多挂修复**（2026-11-25 人批，saas_dev 空库
  二度事件排查尾巴）——L5 checker 会把 op 之间 `//` 注释里的全部 fn-ID 字面量并进
  绑定集，行文引用他仓 ID 的散文注释造成正向多挂红：admin-users.tsp 头注释删
  `M01.F02.I01` 字面量（改为指路 tenant-members.tsp，不落 ID）；tenant-roles.tsp
  尾部悬空注释删 `M00.F04.I02-I04` 字面量（menu grants 绑定归 tenant-role-menus.tsp
  自持）。全 tsp 面扫过：其余 ID 注释均为纯绑定行，无同形污染。消费仓零同步
  （注释不进 openapi 产物，L4.codegen 复验过）。兄弟仓同步清单：无。

- fix(scripts): **seed-db CLI _dev 目标护栏**（2026-11-25 人批立项，saas_dev 空库
  二度事件防复发③）——本脚本先 TRUNCATE 全量重灌，打在 dev 库上且中途死掉正是
  事故形状（TRUNCATE 已提交、灌库零落行）。新增导出纯函数 `assertDevGuard`：
  库名 `*_dev` 结尾且 `SEED_DB_ALLOW_DEV=yes`（逐字，1/true/YES 不算）缺席即抛错
  exit 1、拦在连接前；`*_test` 直放；`seedDatabase()` 测试注入路径不经过本函数。
  main() 接线 + seed-db.d.mts 声明 + tests/seed-db-dev-guard.test.ts 8 用例
  （RED 8 红→GREEN 8 绿→CLI 端到端实证 exit=1）。同批 .env.test PG_DATABASE
  saas_dev→saas_test（防复发②：测试态永不指 _dev；key 集合不变）。
  兄弟仓同步清单：springboot / aspnetcore（.env.test 三键同改指 saas_test）。

- feat(contract): **REQ-2026-038 平台用户管理补登契约仓**——`GET /admin/users`
  （admin-users.tsp，2026-11-05 人裁 AskUserQuestion 获批）+ main.tsp import +
  SysUser.password 改 optional（2026-11-05 人裁：「重建即复用」语义下命中既有用户
  无密码可传，创建新用户仍必填，后端缺密码 400）+ function-tree M01.F05 平台用户
  管理（M01.F05.I01 用户列表（平台级），REQ-2026-038 2026-11-07 人裁新增）+ 既有
  开发中→已上线 GA 翻转（M00/M01/M04 模块与功能行）+ openapi 产物再 emit。本批
  收口 L5.inventory 红：tsp op 补 fn-ID 绑定注释 `// M01.F05.I01 用户列表（平台级）`
  （先例 tenant-members.tsp M01.F02.I01）。消费仓零同步（注释不进 openapi 产物；
  nextjs 消费侧批 18 已落地）。兄弟仓同步清单：无。

- chore(seeds): **REQ-2026-042 T1 基础数据菜单洗链**（dfd7f09）——sys_menu 基础数据组九项
  重排（型号/规格/等级/牌号/报告名称/样品界面/参数界面/计算方法/技术要求）+ 新增样品界面
  028 行（path=specimen-interfaces，sortOrder=6）+ 计算方法 path 旧→新路由对齐
  （inspection-calculation-rules→inspection-calculation-methods）+ sys_role_menu admin
  角色追加 028（27→28）。saas_dev 重浇 + 探针六项 PASS。兄弟仓同步清单：
  lab-management-system-shared（T2.5 码表清洗）/ lab-management-system-nextjs（T3 维护页）。

- chore(rename): 系统显示名统一（suite 全家族批）——「实验室管理系统」→「建筑工程实验室管理系统」；「身份平台」名称位（标题/品牌/包描述/UI 标签）→「SaaS 多租户多应用身份平台」，行文短称保留。同批兄弟仓同节奏提交。

## [0.2.13] — 2026-08-27

- 初始化台账：契约仓：TypeSpec 真源，产出 OpenAPI 3.1 + SQL DDL。历史变更见 git log 与 `.state/session.json`。
