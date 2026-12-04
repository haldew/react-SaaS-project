# ADR 0001：前端技术选型

- 状态：已采纳
- 日期：2026-12-04

## 背景

交付一个可运行的 SaaS 后台（员工 + 采购单），重点是工程系统（harness）而不是视觉。需要：快速起项目、稳定的表格/表单、可替换的 Mock、单一契约来源，并让 AI 与人工协作有清晰约束。

## 决策

| 领域       | 选择                         | 放弃                                                           |
| ---------- | ---------------------------- | -------------------------------------------------------------- |
| 构建       | Vite + React 19 + TypeScript | Next.js（无 SSR/SEO 需求，多一层运行时）                       |
| 组件       | Ant Design 6 + 薄封装        | ProComponents（会把考点外包）、自研组件库（成本过高）          |
| 服务端状态 | TanStack Query               | Redux / Zustand（没有跨页客户端状态）                          |
| 契约       | Zod 单一来源                 | 手写 OpenAPI（会漂移）、Yup 作为主校验（类型推导弱）           |
| Mock       | MSW（网络层）                | 组件内假数据（换后端要改业务代码）、json-server（多一个进程）  |
| 路由       | React Router 7               | TanStack Router（团队更熟 RR，且本题路由简单）                 |
| 单测       | Vitest + Testing Library     | Jest（与 Vite 集成成本更高）                                   |
| 边界       | ESLint `boundaries` 固化分层 | 仅靠约定 / CRUD DSL 引擎（维护成本高，且会外包分层与复用考点） |
| 包管理     | pnpm                         | npm / yarn（锁文件与 workspace 体验更弱）                      |
| 规格       | OpenSpec（后续引入）         | 一上来就 Spec Kit 全套（对短期单人项目过重）                   |

## 后果

- 正面：依赖少、启动快、契约与 Mock 同源；换后端只改环境变量；分层可被工具强制。
- 负面：AntD 定制空间有限；Zod 单一校验需要自己写 `setFields` 映射；列表 hook 需「写两遍再抽」。
- 约束：不引入第二套样式体系；不引入 ProTable/ProForm；不引入全局 store；不做配置驱动 CRUD DSL。

## 相关

- [架构与复用边界](../plan/B-layers.md)
