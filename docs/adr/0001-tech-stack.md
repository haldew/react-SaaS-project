# ADR 0001：前端技术选型

- 状态：已采纳
- 日期：2026-12-04

## 问题

要在可演示的采购协同台（员工档案 + 采购单）里同时练「约束与反馈」：表格表单要稳、Mock 可替换、契约单一、AI/人工能按同一套规矩改代码。选哪条技术路径？

## 选项

| 方案                                          | 概要                  | 代价                                   |
| --------------------------------------------- | --------------------- | -------------------------------------- |
| A. Next.js 全栈                               | SSR/RSC + 路由约定    | 本题无 SEO/SSR；多一层运行时与部署心智 |
| B. Vite SPA + AntD 薄封装 + Query + Zod + MSW | 浏览器内契约同源 Mock | 定制皮肤空间有限；映射 422 需自写      |
| C. 上 ProComponents / 自研组件库              | 表格表单开箱          | 考点被外包，或自研成本爆掉             |
| D. 手写 OpenAPI 为主契约                      | 文档先行              | 易与实现漂移；Yup 主校验类型弱         |

## 选择

采纳 **B**，并固定周边：

| 领域       | 落点                     | 未选                                       |
| ---------- | ------------------------ | ------------------------------------------ |
| 构建       | Vite + React 19 + TS     | Next.js                                    |
| UI         | Ant Design 6 + 薄封装    | ProComponents、自研库                      |
| 服务端缓存 | TanStack Query           | Redux / Zustand（无跨页客户端全局状态）    |
| 契约       | Zod 单一来源             | 手写 OpenAPI 主源、Yup 主校验              |
| Mock       | MSW 网络层               | 组件内假数据、json-server 另起进程         |
| 路由       | React Router 7           | TanStack Router（团队更熟 RR，路由也简单） |
| 单测       | Vitest + Testing Library | Jest（Vite 集成更重）                      |
| 分层       | ESLint `boundaries`      | 纯约定 / CRUD DSL 引擎                     |
| 包管理     | pnpm                     | npm / yarn                                 |
| 规格       | OpenSpec（已引入）       | 一上来 Spec Kit 全家桶                     |

采购隐喻：先把「询价单格式」（Zod）定死，再让「临时供应商」（MSW）按同一格式送货；换真后端只换送货地址（`VITE_API_MODE`），不改仓管流程。

## 放弃证据

- Next：无 SSR 需求却引入服务端心智，与「纯 SPA + MSW」演示路径冲突。
- ProTable/ProForm：列表/表单组织与复用边界是本题要展示的能力，外包后无话可讲。
- 组件内假数据：一切换 HTTP 就要改业务组件，违反「契约在边界」。
- CRUD DSL：维护面变成第二套语言，且掩盖分层错误。

## 回滚

若 AntD 6 阻塞交付，UI 库可退 5.27.x（见 ADR 0002），**构建器 / Query / Zod / MSW / 分层策略不变**。若团队强制 SSR，再单开 ADR 评估 Next，而不是偷偷加。

## 后果

- 利：依赖面小、启动快、契约与 Mock 同源；换后端主要改环境变量。
- 弊：AntD 主题天花板低；Zod→表单错误映射要自己维护。
- 硬约束：不混第二套样式；不用 ProTable/ProForm；不上全局 store；不做配置驱动 CRUD DSL。

## 相关

- [架构与复用边界](../plan/B-layers.md)
