import { expect, test } from '@playwright/test'

test('[PO-01] 新建采购单金额按元入、按分存', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()
  await page.getByRole('link', { name: '采购单' }).click()
  await expect(page).toHaveURL(/\/purchase-orders/)
  await expect(page.getByText('共 11 条')).toBeVisible()

  await page.getByRole('button', { name: /新建采购单/ }).click()
  const drawer = page.getByRole('dialog', { name: '新建采购单' })
  await expect(drawer).toBeVisible()

  await drawer.getByLabel('员工').click()
  await drawer.getByLabel('员工').fill('王芳')
  await page.getByTitle('王芳', { exact: true }).click()

  await drawer.getByLabel('金额').fill('1234.56')
  await drawer.getByRole('button', { name: /创\s*建/ }).click()

  await expect(page.getByText('已创建')).toBeVisible()
  await expect(page.getByText('共 12 条')).toBeVisible()
  // FenDisplay 用 Intl 格式化分→元；123456 分 = ¥1,234.56
  await expect(page.getByText('¥1,234.56')).toBeVisible()
})

test('[PO-02] 合法流转 + approved 不可删 (po_001 draft→submitted; approved e.g. po_003)', async ({
  page,
}) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()
  await page.getByRole('link', { name: '采购单' }).click()
  await expect(page.getByText('共 11 条')).toBeVisible()

  // po_001 可能不在首页；用单号关键词定位
  await page.getByPlaceholder('搜索单号或员工').fill('PO-20260105-0001')
  await page.getByPlaceholder('搜索单号或员工').press('Enter')
  const draftRow = page.getByRole('row', { name: /PO-20260105-0001/ })
  await expect(draftRow).toBeVisible()
  await expect(draftRow.getByText('草稿')).toBeVisible()

  await draftRow.getByRole('button', { name: /提\s*交/ }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /提\s*交/ })
    .click()
  await expect(page.getByText('提交成功')).toBeVisible()
  await expect(draftRow.getByText('已提交')).toBeVisible()

  await page.getByPlaceholder('搜索单号或员工').fill('PO-20260106-0001')
  await page.getByPlaceholder('搜索单号或员工').press('Enter')
  const approvedRow = page.getByRole('row', { name: /PO-20260106-0001/ })
  await expect(approvedRow).toBeVisible()
  await expect(approvedRow.getByText('已批准')).toBeVisible()

  await approvedRow.getByRole('button', { name: /删\s*除/ }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /删\s*除/ })
    .click()
  await expect(page.getByText('已批准的采购单不可删除')).toBeVisible()
  await expect(page.getByRole('row', { name: /PO-20260106-0001/ })).toBeVisible()
})

test('[PO-02b] 非法流转有提示 (approved → cancelled)', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()
  await page.getByRole('link', { name: '采购单' }).click()
  await expect(page.getByText('共 11 条')).toBeVisible()

  await page.getByPlaceholder('搜索单号或员工').fill('PO-20260106-0001')
  await page.getByPlaceholder('搜索单号或员工').press('Enter')
  const approvedRow = page.getByRole('row', { name: /PO-20260106-0001/ })
  await expect(approvedRow).toBeVisible()
  await expect(approvedRow.getByText('已批准')).toBeVisible()

  // UI 对终态不展示流转按钮；经应用 client 打非法边，断言错误码/文案且无成功态
  const result = await page.evaluate(async () => {
    // @ts-expect-error browser-only Vite path
    const { purchaseOrdersApi } = await import('/src/modules/purchase-orders/api.ts')
    try {
      await purchaseOrdersApi.transition('po_003', 'cancelled')
      return { ok: true as const, code: null, message: null }
    } catch (error) {
      // 动态 import 经 ts-expect-error 后丢掉 type predicate；与 AUTH-03 e2e 同样用结构断言
      const err = error as { code?: string; message?: string }
      if (typeof err.code === 'string') {
        return { ok: false as const, code: err.code, message: err.message ?? null }
      }
      return { ok: false as const, code: 'UNKNOWN', message: String(error) }
    }
  })

  expect(result.ok).toBe(false)
  expect(result.code).toBe('INVALID_TRANSITION')
  expect(result.message).toMatch(/采购单当前状态（approved）不允许该操作/)
  await expect(page.getByText(/取消成功|批准成功|提交成功/)).toHaveCount(0)
  await expect(approvedRow.getByText('已批准')).toBeVisible()

  await page.getByRole('button', { name: '刷新' }).click()
  await expect(
    page.getByRole('row', { name: /PO-20260106-0001/ }).getByText('已批准'),
  ).toBeVisible()
})
test('[PO] inactive 员工建单失败 (emp_005 周伟)', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()
  await page.getByRole('link', { name: '采购单' }).click()
  await expect(page.getByText('共 11 条')).toBeVisible()

  await page.getByRole('button', { name: /新建采购单/ }).click()
  const drawer = page.getByRole('dialog', { name: '新建采购单' })
  await expect(drawer).toBeVisible()

  await drawer.getByLabel('员工').click()
  await drawer.getByLabel('员工').fill('周伟')
  await page.getByTitle('周伟（已停用）', { exact: true }).click()

  await drawer.getByLabel('金额').fill('100.00')
  await drawer.getByRole('button', { name: /创\s*建/ }).click()

  await expect(drawer.getByText('该员工已停用，不能新建采购单').first()).toBeVisible()
  await expect(page.getByText('已创建')).toHaveCount(0)
  await expect(page.getByText('共 11 条')).toBeVisible()
})
