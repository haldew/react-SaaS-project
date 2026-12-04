# Tasks

## 1. 会话与守卫

- [x] 1.1 登录/me/logout 契约与 handlers，client 测试覆盖登录与 401
- [x] 1.2 登录页（两个演示账号一键填入）
- [x] 1.3 `RequireAuth` 与 401 跳转带 redirect
- [ ] 1.4 菜单/按钮按角色过滤；viewer 不渲染写入口（随 CRUD UI）
- [ ] 1.5 写接口对 viewer 返回 403；403 只提示不清会话（AUTH-02 / AUTH-03）

## 2. 验证

- [ ] 2.1 契约/集成测试：AUTH-01、AUTH-02、AUTH-03
- [ ] 2.2 e2e：登录保持会话与 viewer 只读（规划）
- [ ] 2.3 `pnpm run verify` 全绿（含 spec 门禁）
