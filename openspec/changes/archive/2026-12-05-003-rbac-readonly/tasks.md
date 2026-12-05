# Tasks

## 1. 会话与守卫

- [x] 1.1 登录/me/logout 契约与 handlers，client 测试覆盖登录与 401
- [x] 1.2 登录页（两个演示账号一键填入）
- [x] 1.3 `RequireAuth` 与 401 跳转带 redirect
- [x] 1.4 `RequireRole` / `useCanWrite`；占位页写入口按角色裁剪（完整 CRUD UI 后续补）
- [x] 1.5 写接口对 viewer 返回 403；403 只 toast 不清会话（AUTH-02 / AUTH-03）

## 2. 验证

- [x] 2.1 契约/集成/页面测：AUTH-01、AUTH-02、AUTH-03
- [x] 2.2 e2e：登录保持会话、viewer 只读、403 不清会话
- [x] 2.3 `pnpm run verify` 全绿（含 spec 门禁）
