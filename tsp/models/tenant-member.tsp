using TypeSpec.Http;

// tenant_member — the tenant-local identity for a global sys_user.
// 嵌套行模型已退役（见下）；本文件现承载状态枚举与扁平视图/membership 行。
// tenant_member 的嵌套行模型与邀请嵌套视图已随 invitations 链退役删除
// （2026-12-08 人裁①；op 移除见 routes/tenant-members.tsp，死模型清理 2026-12-15）。
namespace Saas.Identity.Shared;

// 裁决 2（2026-09-12）：值域扩为 active | invited | suspended | disabled。
// DB tenant_member.status / sys_user.status 是裸 smallint 无 CHECK：
// 1=active, 2=invited, 0/其他=disabled，suspended 放行（drizzle/0000 无需迁移）。
// oracle（saas-msw :5100）实测 /tenants/{t}/members 返回 active|invited|suspended。
enum TenantMemberStatus {
  active,
  invited,
  suspended,
  disabled,
}

// tenant_memberships 行（DB: tenant_memberships）——login.availableTenants、
// GET /me/tenants、GET /me.memberships 共用的扁平成员关系行。
// oracle 实测键：id/userId/tenantId/roleIds/status/joinedAt（id = membership 行 id）。
model TenantMembership {
  @format("uuid") id: string;

  @format("uuid") userId: string;

  @format("uuid") tenantId: string;

  roleIds: string[];

  status: TenantMemberStatus;

  joinedAt: utcDateTime;
}

// 裁决 1（2026-09-12）：成员 CRUD 统一扁平 User shape，顶层 id = sys_user.id（user_id）。
// oracle 实测（saas-msw :5100）GET/POST/PATCH /tenants/{t}/members[/{userId}]、
// PUT .../roles、PATCH .../status 响应同此 shape；无 memberName/isOwner/joinedAt。
model TenantMemberUserView {
  // 语义 = sys_user.id（user_id），成员寻址主键
  @format("uuid") id: string;

  @format("uuid") tenantId: string;

  @minLength(1)
  @maxLength(64)
  username: string;

  @format("email") email?: string;

  status: TenantMemberStatus;

  roleIds: string[];

  createdAt: utcDateTime;

  updatedAt: utcDateTime;
}

// oracle 实测 POST /me/tenants/{t}/switch 响应：无 clientId（契约旧字段已删）。
model SwitchTenantResponse {
  accessToken: string;

  refreshToken: string;

  expiresAt: utcDateTime;

  @format("uuid") tenantId: string;
}

// 裁决 1：/me 扁平化。oracle 实测 GET /me 返回 {id, email, memberships, currentTenantId}，
// 不再嵌套 user: SysUser；memberships 行 = TenantMembership。
model CurrentUser {
  @format("uuid") id: string;

  @format("email") email?: string;

  memberships: TenantMembership[];

  @format("uuid") currentTenantId?: string;
}

model SetTenantMemberRolesRequest {
  roleIds: string[];
}
