import { expect, test } from '@playwright/test'

test('[AUTH] 未登录访问业务路由跳登录', async ({ page }) => {
  await page.goto('/employees')
  await expect(page).toHaveURL(/\/login\?redirect=%2Femployees/)
  await expect(page.getByRole('button', { name: '运营负责人' })).toBeVisible()
})

test('[AUTH-01] 运营负责人登录并保持会话', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()

  await expect(page).toHaveURL(/\/employees$/)
  await expect(page.getByText('运营负责人', { exact: true })).toBeVisible()
  await expect(page.getByText('共 8 条')).toBeVisible()

  await page.reload()
  await expect(page).toHaveURL(/\/employees$/)
  await expect(page.getByText('运营负责人', { exact: true })).toBeVisible()
  await expect(page.getByText('共 8 条')).toBeVisible()
  await expect(page.getByRole('button', { name: '退出' })).toBeVisible()
})

test('[AUTH-02] 审计只读无写入口', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '审计只读' }).click()

  await expect(page).toHaveURL(/\/employees$/)
  await expect(page.getByText('共 8 条')).toBeVisible()
  await expect(page.getByRole('button', { name: /新建员工/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /编\s*辑/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /删\s*除/ })).toHaveCount(0)

  await page.getByRole('link', { name: '采购单' }).click()
  await expect(page).toHaveURL(/\/purchase-orders$/)
  await expect(page.getByText('共 11 条')).toBeVisible()
  await expect(page.getByRole('button', { name: /新建采购单/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /提\s*交/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /批\s*准/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /删\s*除/ })).toHaveCount(0)
})

test('[AUTH-02] 采购员员工只读、采购单可写', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '采购员' }).click()

  await expect(page).toHaveURL(/\/employees$/)
  await expect(page.getByText('采购员', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('共 8 条')).toBeVisible()
  await expect(page.getByRole('button', { name: /新建员工/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /编\s*辑/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /删\s*除/ })).toHaveCount(0)

  await page.getByRole('link', { name: '采购单' }).click()
  await expect(page).toHaveURL(/\/purchase-orders$/)
  await expect(page.getByText('共 11 条')).toBeVisible()
  await expect(page.getByRole('button', { name: /新建采购单/ })).toBeVisible()
  await page.getByRole('button', { name: /新建采购单/ }).click()
  await expect(page.getByRole('dialog', { name: '新建采购单' })).toBeVisible()
})

test('[AUTH-03] 403 不清会话', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '审计只读' }).click()
  await expect(page).toHaveURL(/\/employees$/)
  await expect(page.getByText('审计只读', { exact: true })).toBeVisible()

  // 走应用挂载的同一 request 实例（ForbiddenToastBridge），避免动态 import 双份 singleton
  const result = await page.evaluate(async () => {
    const http = (
      window as Window & {
        __saasHttp?: {
          getToken: () => string | null
          requestVoid: (path: string, options?: { method?: string }) => Promise<void>
        }
      }
    ).__saasHttp
    if (!http) throw new Error('__saasHttp probe missing')
    const tokenBefore = http.getToken()
    let status = 0
    try {
      await http.requestVoid('/employees/emp_001', { method: 'DELETE' })
    } catch (error) {
      status = (error as { status?: number }).status ?? 0
    }
    return { status, tokenBefore, tokenAfter: http.getToken() }
  })

  expect(result.status).toBe(403)
  expect(result.tokenAfter).toBe(result.tokenBefore)
  expect(result.tokenAfter).toBeTruthy()
  await expect(page.getByText('当前角色无权限')).toBeVisible()
  await expect(page).toHaveURL(/\/employees$/)
  await expect(page.getByText('审计只读', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '退出' })).toBeVisible()
})
