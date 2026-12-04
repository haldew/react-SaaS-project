审阅当前 `git diff`，按 AGENTS.md 第 8 节 DoD 逐条核对，并重点看：

1. 是否跨 feature 依赖或重复表格/表单；
2. loading / empty / error 是否齐全且可重试；
3. 401/403/404/409/422 是否有可达 UI；
4. 是否用 `useEffect` 同步 Query 到本地 state；
5. `amountCents` 与日期是否走统一工具；
6. 表单是否只有 Zod 一份校验；
7. 测试断言是否真能在实现写错时失败。

输出：阻断项 / 建议项 / 已确认无问题。不要直接改代码。
