using TypeSpec.Http;

// M00.F02 — tenant membership management. Role writes target tenant_member.
// 裁决 1（2026-09-12）：路径参数 {userId} 语义 = sys_user.id（user_id），
// 除 invitations 外响应均为扁平 TenantMemberUserView（顶层 id = user id）。
// 端点路径不动（L2 SSOT 按路径扫源码）。
@route("/tenants/{tenantId}/members")
@tag("tenant-members")
namespace Saas.Identity.Shared.TenantMembers {
  // M00.F02.I01 list members
  @get
  // 注：分页语义挂 op 级不入参数级 @doc——openapi-generator python-fastapi 模板对参数
  // description 生成 Annotated[Field]+Query 混用形态，FastAPI 校验 400（消费仓 L4 实证 2026-10-30）。
  @doc("分页：page 0 基（Spring Data Pageable），首页 page=0；pageSize 每页条数。")
  op listTenantUsers(
    @path tenantId: string,
    @query page?: int32,
    @query pageSize?: int32,
    @query status?: TenantMemberStatus,
  ): Page<TenantMemberUserView> | ErrorResponse;

  // M00.F02.I02 create global sys_user and tenant_member
  @post
  op createTenantUser(@path tenantId: string, @body body: CreateSysUserRequest): TenantMemberUserView | ErrorResponse;

  // M00.F02.I03 member detail
  @get
  @route("/{userId}")
  op getTenantUser(@path tenantId: string, @path userId: string): TenantMemberUserView | ErrorResponse;

  // M00.F02.I04 update global sys_user/member fields
  @patch
  @route("/{userId}")
  op updateTenantUser(
    @path tenantId: string,
    @path userId: string,
    @body body: UpdateSysUserRequest,
  ): TenantMemberUserView | ErrorResponse;

  // M00.F02.I05 remove tenant member; the global sys_user remains
  @delete
  @route("/{userId}")
  op deleteTenantUser(@path tenantId: string, @path userId: string): void | ErrorResponse;

  // M01.F02.I01 assign roles through tenant_member_role
  @put
  @route("/{userId}/roles")
  op assignTenantMemberRoles(
    @path tenantId: string,
    @path userId: string,
    @body body: SetTenantMemberRolesRequest,
  ): TenantMemberUserView | ErrorResponse;

  // invitations 链已退役（2026-12-08 人裁①）：nextjs 2026-11-04 退役推全家族，契约
  // 随之收口；替代形态=成员管理页「搜索选人直建」（见上方创建成员 op）。op 本体移除，
  // 生成物随 emit 同步消失；功能树两行已翻已废弃（tree_change 正门同批）。

  // M00.F02.I08 member status toggle (enable/disable)
  @patch
  @route("/{userId}/status")
  op changeTenantUserStatus(
    @path tenantId: string,
    @path userId: string,
    @body body: { status: TenantMemberStatus },
  ): TenantMemberUserView | ErrorResponse;
}
