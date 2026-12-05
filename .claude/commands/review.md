# /review — 采购台 diff 审阅（只评不改）

材料：当前 `git diff`（含未提交）。对照 `AGENTS.md` 合并前核对表。

## 评分维（每维：阻断 / 建议 / 通过）

| 维       | 问什么                                       | 采购台举例                                  |
| -------- | -------------------------------------------- | ------------------------------------------- |
| A 边界   | 跨 module？复制表格/表单？                   | employees 是否 import purchase-orders       |
| B 体感   | loading / empty / error 是否齐全且可重试     | 采购单列表失败能否再请求                    |
| C 错误面 | 401 / 403 / 404 / 409 / 422 是否有可达 UI    | `EMPLOYEE_HAS_ORDERS`、`INVALID_TRANSITION` |
| D 状态   | 有无 `useEffect` 把 Query 镜像进 local state | —                                           |
| E 计量   | 金额是否 `amountCents`；日期是否统一工具     | 禁止业务里 `* 100` 浮点                     |
| F 校验   | 是否只有 Zod 一份                            | 有无 antd `rules` 第二源                    |
| G 测试   | 断言能否在实现写错时失败                     | 改坏 transition 是否红                      |

## 输出格式

```
阻断：
- …

建议：
- …

已确认无问题：
- …
```

不要直接改代码。
