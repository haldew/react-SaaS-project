import { expect, test } from '@playwright/test'

test('[EMP-01] 员工筛选进 URL 且刷新还原', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()
  await expect(page).toHaveURL(/\/employees$/)
  await expect(page.getByText('共 8 条')).toBeVisible()

  await page.getByPlaceholder('搜索员工姓名').fill('王')
  await page.getByPlaceholder('搜索员工姓名').press('Enter')
  await expect(page.getByText('共 1 条')).toBeVisible()
  await expect(page.getByText('王芳')).toBeVisible()

  // QueryToolbar 里第一个 combobox 是部门
  await page.getByRole('combobox').nth(0).click()
  await page.getByTitle('工程', { exact: true }).click()

  await expect(page).toHaveURL(/keyword=/)
  await expect(page).toHaveURL(/department=engineering/)
  await expect(page.getByText('共 1 条')).toBeVisible()

  await page.reload()
  await expect(page).toHaveURL(/department=engineering/)
  await expect(page.getByText('共 1 条')).toBeVisible()
  await expect(page.getByText('王芳')).toBeVisible()
  await expect(page.getByPlaceholder('搜索员工姓名')).toHaveValue('王')
})

test('[EMP-02] 员工表单 Zod 校验', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()
  await expect(page.getByText('共 8 条')).toBeVisible()

  await page.getByRole('button', { name: /新建员工/ }).click()
  const drawer = page.getByRole('dialog', { name: '新建员工' })
  await expect(drawer).toBeVisible()

  await drawer.getByLabel('姓名').fill('王')
  await drawer.getByLabel('邮箱').fill('not-an-email')
  await drawer.getByLabel('职位').fill('测试')
  await drawer.getByLabel('部门').click()
  await page.getByTitle('工程', { exact: true }).click()
  await drawer.getByLabel('状态').click()
  await page.getByTitle('在职', { exact: true }).click()
  await drawer.getByRole('button', { name: /创\s*建/ }).click()

  await expect(drawer.getByText('姓名至少 2 个字')).toBeVisible()
  await expect(drawer.getByText('邮箱格式不正确')).toBeVisible()
  await expect(page.getByText('已创建')).toHaveCount(0)
  await expect(page.getByText('共 8 条')).toBeVisible()
})

test('[EMP-03] 有未取消采购单的员工不可删 (emp_003 李敏)', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()
  await expect(page.getByText('共 8 条')).toBeVisible()

  const row = page.getByRole('row', { name: /李敏/ })
  await expect(row).toBeVisible()
  await row.getByRole('button', { name: /删\s*除/ }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /删\s*除/ })
    .click()

  await expect(page.getByText(/该员工有 \d+ 张未取消的采购单，不能删除/)).toBeVisible()
  await expect(page.getByRole('row', { name: /李敏/ })).toBeVisible()
})

test('[EMP-03b] 无关联员工可删 (emp_004 陈静)', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '运营负责人' }).click()
  await expect(page.getByText('共 8 条')).toBeVisible()

  const row = page.getByRole('row', { name: /陈静/ })
  await expect(row).toBeVisible()
  await row.getByRole('button', { name: /删\s*除/ }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /删\s*除/ })
    .click()

  await expect(page.getByText('已删除')).toBeVisible()
  await expect(page.getByRole('row', { name: /陈静/ })).toHaveCount(0)
  await expect(page.getByText('共 7 条')).toBeVisible()
})
