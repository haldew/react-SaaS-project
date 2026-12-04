按 AGENTS.md 第 6 节 7 步实现采购协同台的新模块 `<模块名>`（参考 employees / purchase-orders）。

先输出计划（改哪些文件、每步验证命令），等确认后再动手。
每步完成后立刻跑对应检查；失败先修，不跳步。
禁止改写 `kit/ui` 既有 props 语义；需扩展时先说明理由。
契约变更必须先改 Zod schema 与 mock，再碰 UI。

最后跑 `pnpm run verify`，贴通过/失败项与耗时。
