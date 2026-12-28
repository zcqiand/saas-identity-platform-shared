# CHANGELOG — saas-identity-platform-shared

格式参照 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

- feat(seeds-i18n): **en 文案瘦身——28 菜单标题 + 2 clientName 精准 trim（2026-12-28 人批收尾批 Task 1）**——用户批注「en 种子翻译明显过长」。`_work/2026-12-27-i18n-data/cache-en.json` 30 目标键 trim（菜单/导航 ≤28 字符紧凑名词：Dashboard / Sample Receipts / Contracts / Lab Process / Statistics / Test Capability / Master Data…；clientName：lab-management→`Construction Lab Management` 27 字符、saas-console→`SaaS Identity Platform` 22 字符——后者原 `SaaS Console` 12 字符已短，随正典表对齐平台名，**待人裁追认**；伴随修掉 等级维护/牌号维护 双行同译 "Grade maintenance" 撞名 → Grades / Brands），双 seeds-i18n 确定性重生成：本仓 oauth_client 2 行 + sys_menu 27 行（仪表盘→Dashboard 原值即目标值 no-op）。descriptions（detail 字段 ≤110 预算）本批不动；base `seeds/` 一行不动；es/de 菜单标题不动（批注只指 en）。diff 对账 uniq 计数实证仅目标键对应行变化；生成前备份 `_work/menu-locale/cache-en.json.bak`。**连带**：lab-management-system-shared `inspection_param_interfaces.json` 46 行 label「Technical requirements」→「Technical Requirements」（参考数据 label 与菜单标题共用 zh 键，见该仓 CHANGELOG）。
- feat(seeds): erp/crm 应用剔除（2026-12-28 人裁：无实际应用承接，redirect localhost:3010/3020 纯演示）——oauth_client 4→2、sys_menu 42→28、sys_role_menu 3→2（globex 14 菜单 grant 随退役）、manifest counts 同步、APP_IDS.erp/.crm 导出删除（全族零消费者实证）、seeds-i18n 再生零残留（apps 副本 20→10）；saas_dev 重灌达标 12 应用。消费仓回放：nextjs 钉数 2 处（app-switch 4→2、three-way grants 3→2）同批；react/vue 在途登录 i18n 批注意 apps 面已缩。
- fix(seed-db): loadI18nSeedSet 放行 manifest.json 溯源件（dir 可注入）——saas_dev 灌库 fail-fast 实付：生成器独立 manifest 撞未知文件炸；TDD 回归测试 1 例；随批灌装 saas_dev 达标（24 应用/8 租户/5 语言 alice）。
- feat(seeds): **i18n 种子分文件 B 案（2026-12-28 人裁）**——语言副本行退役混排进 `seeds/`（混排会冲全家族种子数量护栏与 CT 断言面），改住独立 `seeds-i18n/`：tenant/sys_user/sys_role/tenant_member/oauth_client/sys_menu/sys_role_menu 各 5 语副本（acme-tw/en/ja/de/es 租户 + alice-<sfx> 账号 + 应用/菜单/授权全量复制，密码统一 dev123456）+ 独立 manifest；生成器=`_work/2026-12-27-i18n-data/build-saas-seeds.mjs`（base 快照 + 五语 cache）。`seeds/` 保持 base 口径：数量护栏/CI/CT 数据面确定性零触碰。`scripts/seed-db.mjs` 增 `shouldIncludeI18n`（目标库名 *_test → false，dev/prod → true，无库名段 fail-fast 禁兜底）+ `mergeI18nRows`（副本行按表追加 base 之后、不就地污染入参、未知键炸）+ 语言租户订阅本地化应用（tenantKey `acme-<sfx>` → 追加 `lab-management-<sfx>` tenant_application 行）；CLI 主路径按库名分流加灌。TDD：`tests/seed-db.test.ts` 增 4 例契约（红证在案）+ `seed-db.d.mts` 两函数声明。兄弟仓同步清单：lab-management-system-shared（同款 mergeI18nTables）、saas-identity-platform-nextjs（seed-db.mjs 孪生镜像同批回放）。
- chore(contract): **invitations 死模型清理（2026-12-15，0aa9bf7 op 退役收尾）**：
  `tsp/models/tenant-member.tsp` 删 `TenantMemberView`（邀请端点专用嵌套视图）与
  `TenantMember`（DB 行模型，仅被前者引用）+ 邀请端点陈旧注释清。openapi.yaml 零
  diff——TypeSpec emitter 只发 op 可达模型，0aa9bf7 删 op 时两者已自动摘出产物；
  本次=SSOT 源面卫生清。门 L0-L5 全绿 exit 0（L5 端点↔树 1:1 PASS）。

- fix(scripts): migrate-db.mjs DATABASE_URL 形态反向解析 PG_*（2026-12-14，lab shared 同款
  回放）——drizzle.config.ts 只认 PG_*（fail-fast，ADR-0019），DATABASE_URL 形态入口
  （e2e ci.yml 的 `DATABASE_URL="$E2E_DATABASE_URL" node scripts/migrate-db.mjs`）此前
  drizzle-kit 子进程读到空 PG_HOST 直接退出=`PG_HOST env required`，saas e2e 定时 CI
  连红 5 天（run 49072697581 同形状）。修：DATABASE_URL 在场时解析 hostname/port/user/
  password/dbname 灌 PG_*（显式 PG_* 优先不覆盖）。saas_test 本机 red→green 实证。

- feat(contract): **invitations op 退役 + authorize scope 改必填**（2026-12-08 人裁①③，
  用户会话内明示「按退役处理」与「改契约」）双契约变更一次 emit：
  ① `tsp/routes/tenant-members.tsp` 移除 `inviteTenantUser`（POST
  `/tenants/{t}/members/invitations`）——nextjs 2026-11-04 退役推全家族收口，替代
  形态=「搜索选人直建」（createTenantUser）。功能树 M00.F02.I06（已上线→已废弃）/
  I07（规划→已废弃）tree_change 正门同批（批准依据=人裁①会话明示，提案 reason
  引用在案）；flow-function-map / user-model 五处引用同批注记。
  ③ `tsp/routes/oauth.tsp` `AuthorizeCodeRequest.scope` optional→必填
  （@minLength(1)）——授权码必须锚定 scope 落库供 token 交换校验（nextjs 5.59
  B-1 min(1) 保底语义在先，契约此前过松）。生成物 required 数组含 scope。
  指纹：tsp 注释含裸功能 ID 会被 L5.inventory 锚到下一 op（多挂假红）——退役注记
  注释禁写 M 前缀 ID。消费仓回放清单（硬规则 §2 同批纪律，随批逐仓）：aspnetcore /
  springboot / rails / fastapi / kotlin / laravel（invitations 移除 + scope 必填
  400/422）；nextjs（两者皆已合规零改动）/ go·django（无 authorize 无 invitations
  零改动）；CT 断言面同批；flutter 生成物+树行回放另批。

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
