# /fix-ci — 门禁失败分流

## 输入

粘贴 CI 日志，或本地 `pnpm run verify` 输出。

## 分流（只修第一个真实失败）

```
format 失败?     → 跑 prettier，不改业务逻辑
lint / layers → 修 import 或禁令违规；禁止 eslint-disable 刷绿
typecheck        → 修类型；禁止 any / ts-ignore 逃生
test             → 先看实现是否错；测错则写证据再改断言
spec             → 补 OpenSpec / 需求 ID 引用；勿删规格过关
build            → 修构建断裂
```

## 禁止项

- 删测试、放宽断言、加 `any`、跳过 lint 换绿
- 改 mock 种子伪造「业务已修」

## 完成标准

再次 `pnpm run verify`，并用一两句话说明：**根因** + **为何同类失败不会立刻复发**。
