# 后续扩展说明（buyer）

归档 change `003-rbac-readonly` 当时只落地 admin / viewer。

后续在 **不改动** 既有 admin/viewer 演示账号的前提下，于生效规格 `openspec/specs/auth/spec.md` 将 AUTH-02 扩展为三角色矩阵，新增 `buyer`（采购员）：员工只读、采购单可写；对应 seed / MSW / `useCanWriteEmployees` + `useCanWritePurchaseOrders` / 登录快捷入口 / 头栏标签与测试同步落地。

本文件仅作归档旁注，不回写 tasks 勾选状态。
