import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

test.describe("smoke", () => {
  test("health responde", async ({ request }) => {
    const res = await request.get("/api/health")
    expect(res.ok()).toBe(true)
    expect(await res.json()).toMatchObject({ status: "ok" })
  })

  test("página inicial carrega", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  })

  test("área logada exige login e preserva o destino", async ({ page }) => {
    await page.goto("/app")
    await expect(page).toHaveURL(/\/login\?next=%2Fapp/)
    await expect(page.getByLabel("E-mail")).toBeVisible()
  })

  test("cabeçalhos de segurança presentes", async ({ request }) => {
    const res = await request.get("/")
    const h = res.headers()
    expect(h["x-content-type-options"]).toBe("nosniff")
    expect(h["x-frame-options"]).toBe("DENY")
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'")
    expect(h["x-powered-by"]).toBeUndefined()
  })
})

test.describe("acessibilidade (WCAG 2.1 AA)", () => {
  for (const path of ["/", "/login"]) {
    test(`sem violações em ${path}`, async ({ page }) => {
      await page.goto(path)
      await page.getByRole("heading", { level: 1 }).waitFor()
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze()
      expect(results.violations).toEqual([])
    })
  }
})
