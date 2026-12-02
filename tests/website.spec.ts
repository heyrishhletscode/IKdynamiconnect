import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile, unlink } from "node:fs/promises";
import path from "node:path";
import { sectors } from "../lib/sectors";

test("office opening reveals circular sector choices and pauses motion", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("IK Dynamic Connect");
  await expect(page.locator(".globe-canvas")).toHaveClass(/is-ready/);
  await expect(page.locator(".sector-arc")).toHaveCount(4);
  await expect(page.locator(".globe-label")).toHaveCount(0);
  await expect(page.locator(".globe-label-telecom")).not.toBeVisible();
  expect(await page.locator("#about").evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(970);
  const globe = await page.locator(".globe-canvas").boundingBox();
  expect(globe).not.toBeNull();
  await page.mouse.move(globe!.x + globe!.width / 2, globe!.y + globe!.height / 2);
  await expect(page.locator(".globe-label-telecom")).toBeVisible();
  await expect(page.locator(".globe-experience")).toHaveClass(/is-office/);
  await expect(page.getByRole("link", { name: "Scroll into the IK world" })).toBeVisible();
  await page.getByRole("button", { name: "Pause page motion" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  await page.keyboard.press("Escape");
  await page.mouse.move(0, 0);
  await expect(page.locator(".globe-label-telecom")).not.toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: "test-results/desktop-home.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("all sectors and services have dedicated pages, unknown routes return 404", async ({ request }) => {
  for (const sector of sectors) {
    const response = await request.get(`/sectors/${sector.id}`);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(sector.headline.replaceAll("&", "&amp;"));
    for (const service of sector.services) {
      const detail = await request.get(`/sectors/${sector.id}/${service.slug}`);
      expect(detail.status(), `${sector.id}/${service.slug}`).toBe(200);
      expect(await detail.text()).toContain("Enquire about this service");
    }
  }
  expect((await request.get("/sectors/not-a-sector")).status()).toBe(404);
  expect((await request.get("/sectors/telecom/not-a-service")).status()).toBe(404);
});

test("nested telecom navigation reaches consumer plans and preserves enquiry selection", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Our sectors", exact: true }).click();
  await page.locator(".mega-sector").filter({ has: page.locator(".mega-title", { hasText: "Telecom" }) }).getByText("Postpaid mobility", { exact: true }).click();
  await page.locator("#sector-menu").getByRole("link", { name: "Consumer postpaid plans" }).click();
  await expect(page).toHaveURL(/\/sectors\/telecom\/consumer-plans$/);
  await page.getByRole("link", { name: "Enquire about this service" }).click();
  await expect(page.getByLabel("I'm interested in")).toHaveValue("telecom");
  await expect(page.getByLabel("Service", { exact: true })).toHaveValue("consumer-plans");
  await page.getByLabel("I'm interested in").selectOption("cloud");
  await expect(page.getByLabel("Service", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Service", { exact: true }).locator("option")).toHaveCount(5);
});

test("enquiry submission persists locally and clearly reports delivery status", async ({ page }) => {
  await page.goto("/contact?sector=cloud&service=aws");
  await page.getByLabel("Your name").fill("Preview Test");
  await page.getByLabel("Email address").fill("preview@example.test");
  await page.getByLabel("Company").fill("Example Test Company");
  await page.getByLabel("What would you like to explore?").fill("A sample cloud requirement for this automated preview check.");
  await page.getByRole("checkbox").check();
  const saved = page.waitForResponse((response) => response.url().endsWith("/api/enquiries") && response.request().method() === "POST");
  await page.getByRole("button", { name: "Save preview enquiry" }).click();
  const response = await saved;
  expect(response.status()).toBe(201);
  const result = await response.json() as { id: string; delivery: string };
  expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
  const filename = path.join(process.cwd(), ".local-data", "enquiries", `${result.id}.json`);
  try {
    await expect(page.getByRole("status")).toContainText("Your enquiry is saved locally.");
    await expect(page.getByRole("status")).toContainText("It has not been emailed");
    const record = JSON.parse(await readFile(filename, "utf8"));
    expect(record).toMatchObject({ name: "Preview Test", sector: "cloud", service: "aws", delivery: "local-preview-only", consent: true });
  } finally {
    await unlink(filename);
  }
});

test("invalid enquiries fail explicitly, without creating a success response", async ({ request }) => {
  const valid = {
    name: "Preview Test", email: "preview@example.test", phone: "", company: "",
    sector: "cloud", service: "aws", message: "A synthetic validation request.", consent: true
  };
  const headers = { origin: "http://127.0.0.1:3010" };
  expect((await request.post("/api/enquiries", { data: valid })).status()).toBe(403);
  const mismatch = await request.post("/api/enquiries", { headers, data: { ...valid, service: "iot-m2m" } });
  expect(mismatch.status()).toBe(400);
  expect(await mismatch.json()).toHaveProperty("error");
  expect((await request.post("/api/enquiries", { headers, data: { ...valid, consent: false } })).status()).toBe(400);
  expect((await request.post("/api/enquiries", { headers, data: { ...valid, email: "invalid" } })).status()).toBe(400);
  expect((await request.post("/api/enquiries", { headers, data: { ...valid, message: "a".repeat(20_000) } })).status()).toBe(413);
});

test("submission errors are visible and entered details are retained", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Preview Test");
  await page.getByLabel("Email address").fill("preview@example.test");
  await page.getByLabel("What would you like to explore?").fill("Testing the form's error handling without submitting an enquiry.");
  await page.getByRole("checkbox").check();
  await page.route("**/api/enquiries", (route) => route.fulfill({
    status: 500, contentType: "application/json", body: JSON.stringify({ error: "The preview storage is unavailable." })
  }));
  await page.getByRole("button", { name: "Save preview enquiry" }).click();
  await expect(page.locator(".enquiry-form").getByRole("alert")).toHaveText("The preview storage is unavailable.");
  await expect(page.getByLabel("Your name")).toHaveValue("Preview Test");
  await expect(page.getByRole("button", { name: "Save preview enquiry" })).toBeEnabled();
});

test("mobile navigation, layout and reduced motion stay usable", async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  await page.locator(".globe-canvas").focus();
  await expect(page.getByRole("button", { name: "Reduced motion enabled", exact: true })).toBeDisabled();
  await expect(page.locator(".globe-label-cloud")).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: "Our sectors", exact: true }).click();
  await page.locator("#sector-menu").getByRole("link", { name: "Cloud Services", exact: true }).click();
  await expect(page).toHaveURL(/\/sectors\/cloud$/);
  for (const url of ["/", "/sectors/telecom", "/sectors/fintech", "/contact?sector=fintech", "/sectors/cloud/aws"]) {
    await page.goto(url);
    const size = await page.evaluate(() => ({ viewport: innerWidth, content: document.documentElement.scrollWidth }));
    expect(size.content, `Overflow at ${url}`).toBeLessThanOrEqual(size.viewport);
  }
  await page.goto("/");
  await expect(page.locator(".globe-canvas")).toHaveClass(/is-ready/);
  await page.screenshot({ path: "test-results/mobile-home.png", fullPage: true });
  await page.setViewportSize({ width: 768, height: 1024 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(768);
});

test("navigation and enquiry have accessible semantics", async ({ page }) => {
  test.setTimeout(120_000);
  for (const route of ["/contact?sector=fintech", "/"]) {
    await page.goto(route);
    await page.emulateMedia({ reducedMotion: "reduce" });
    if (route === "/") await page.locator(".globe-canvas").focus();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => ({ target: node.target, message: node.failureSummary })) }))).toEqual([]);
  }
});

test("WebGL failure keeps the sector journey usable", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Static globe: explore our sectors" })).toBeVisible();
  await expect(page.locator(".globe-fallback")).not.toHaveClass(/is-hidden/);
  await page.getByRole("button", { name: "Static globe: explore our sectors" }).focus();
  await page.locator(".globe-label-cloud").click();
  await expect(page).toHaveURL(/\/sectors\/cloud$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your ambition. Without the ceiling.");
});

test("context loss removes office hit targets and leaves a usable static ring", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".globe-canvas")).toHaveClass(/is-ready/, { timeout: 30_000 });
  await page.locator(".globe-canvas canvas").evaluate((canvas) => {
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
  });
  await expect(page.locator(".globe-canvas canvas")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Static globe: explore our sectors" })).toBeVisible();
  await expect(page.locator(".portal-sector-menu")).not.toHaveAttribute("style");
  await page.getByRole("button", { name: "Static globe: explore our sectors" }).click();
  await page.locator(".globe-label-cloud").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your ambition. Without the ceiling.");
});

test("an unavailable human asset reports the static fallback without breaking sector links", async ({ page }) => {
  await page.route("**/people/office-walker.glb", (route) => route.fulfill({ status: 503, body: "Unavailable" }));
  await page.goto("/");
  await expect(page.getByText("Static globe preview. All sectors remain available.")).toBeVisible();
  await page.getByRole("button", { name: "Static globe: explore our sectors" }).focus();
  await page.locator(".globe-label-telecom").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Connections that mean business.");
});
