using TypeSpec.Http;

// 2026-11-05 人裁（AskUserQuestion 获批）：全平台用户模糊搜索——
// 「添加成员 = 选择不在成员中的用户（不创建 sys_user）」UI 的数据源。
// query 模糊匹配 username/email（ilike contains），空 query 列全量（分页）。
// 响应复用 SysUser 模型（无 password 字段，不泄漏凭据）。
// fn-ID 绑定已收口（2026-11-19）：M01.F05.I01 已在 function-tree.md 且已上线，
// op 上方注释即 L5 绑定（先例 tenant-members.tsp M01.F02.I01）。
@route("/admin/users")
@tag("admin-users")
namespace Saas.Identity.Shared.AdminUsers {
  // M01.F05.I01 用户列表（平台级）
  @get
  // 注：分页语义挂 op 级不入参数级 @doc——openapi-generator python-fastapi 模板对参数
  // description 生成 Annotated[Field]+Query 混用形态，FastAPI 校验 400（2026-10-30 实证）。
  @doc("分页：page 0 基（Spring Data Pageable），首页 page=0；pageSize 每页条数。query 模糊匹配 username/email（contains，大小写不敏感），缺省列全量。")
  op listSysUsers(
    @query query?: string,
    @query page?: int32,
    @query pageSize?: int32,
  ): Page<SysUser> | ErrorResponse;
}
