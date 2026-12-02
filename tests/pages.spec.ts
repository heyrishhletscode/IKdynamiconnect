import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { sectors } from "../lib/sectors";

const site = process.env.PUBLIC_TEST_URL?.replace(/\/$/, "") ?? "";
const url = (route = "/") => `${site}${route}`;
test.skip(!site, "Set PUBLIC_TEST_URL to test the exported website.");

test("public globe, assets and navigation remain inside the versioned website", async ({ page }) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(url());
  await expect(page.locator(".globe-canvas")).toHaveClass(/is-ready/);
  await page.locator(".globe-canvas").focus();
  await page.getByRole("button", { name: "Pause page motion" }).click();
  await page.keyboard.press("Escape");
  await page.mouse.move(0, 0);
  const outsideVersion = await page.locator("a[href]").evaluateAll((links, base) => {
    const root = new URL(base);
    return links.map((link) => new URL(link.getAttribute("href")!, location.href).href).filter((href) => {
      const target = new URL(href);
      return target.origin === root.origin && target.pathname !== root.pathname && !target.pathname.startsWith(`${root.pathname}/`);
    });
  }, site);
  expect(outsideVersion).toEqual([]);
  await expect(page.locator(".footer-bottom")).toContainText("Public design preview");
  await page.screenshot({ path: "test-results/pages-desktop.png", fullPage: true });
  await page.locator(".globe-canvas").hover();
  await page.locator(".globe-label-telecom").click();
  await expect(page).toHaveURL(url("/sectors/telecom/"));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Connections that mean business.");
  expect(failures).toEqual([]);
});

test("every public service deep link works without a Node server", async ({ request }) => {
  for (const sector of sectors) {
    expect((await request.get(url(`/sectors/${sector.id}/`))).status()).toBe(200);
    for (const service of sector.services) {
      const response = await request.get(url(`/sectors/${sector.id}/${service.slug}/`));
      expect(response.status(), `${sector.id}/${service.slug}`).toBe(200);
      expect(await response.text()).toContain("Enquire about this service");
    }
  }
  for (const asset of ["/brand-logo.png", "/globe-surface.png", "/people/office-walker.glb", "/people/NOTICE.txt", "/land-points.json", "/fonts/manrope.ttf"]) {
    expect((await request.get(url(asset))).status()).toBe(200);
  }
  expect((await request.get(url("/api/enquiries"))).status()).toBe(404);
  expect((await request.get(url("/.local-data/enquiries/"))).status()).toBe(404);
});

test("public enquiry downloads the selected brief without posting personal fields", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (request) => { if (request.method() === "POST") posts.push(request.url()); });
  await page.goto(url("/sectors/cloud/aws/"));
  await page.getByRole("link", { name: "Enquire about this service" }).click();
  await expect(page.getByLabel("Service", { exact: true })).toHaveValue("aws");
  await expect(page.getByText("You're exploring a public design preview.")).toBeVisible();
  await page.getByLabel("Your name").fill("Public Preview Test");
  await page.getByLabel("Email address").fill("preview@example.test");
  await page.getByLabel("What would you like to explore?").fill("A synthetic AWS brief for public website verification.");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create enquiry brief" }).click();
  await expect(page.locator(".form-success")).toContainText("Nothing has been uploaded");
  const downloaded = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download enquiry brief" }).click();
  const download = await downloaded;
  const file = await download.path();
  expect(file).not.toBeNull();
  try {
    const content = await readFile(file!, "utf8");
    expect(content).toContain("Sector: Cloud Services");
    expect(content).toContain("Service: Amazon Web Services");
    expect(content).toContain("A synthetic AWS brief");
    expect(content).toContain("Not emailed or submitted");
  } finally {
    await download.delete();
  }
  expect(posts).toEqual([]);
});

test("public mobile layout, reduced motion and contact labels remain usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/", "/sectors/fintech/", "/contact/?sector=fintech&service=personal-loans", "/privacy/"]) {
    await page.goto(url(route));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
  await expect(page.getByText("Your enquiry stays on your device")).toBeVisible();
  await page.goto(url());
  await expect(page.locator(".globe-canvas")).toHaveClass(/is-ready/);
  await page.locator(".globe-canvas").focus();
  await expect(page.getByRole("button", { name: "Reduced motion enabled", exact: true })).toBeDisabled();
  expect(await page.locator(".connection-ribbon-group").first().locator("span").evaluateAll((items) =>
    items.every((item) => { const box = item.getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth; })
  )).toBe(true);
  await page.keyboard.press("Escape");
  await page.mouse.move(0, 0);
  await page.screenshot({ path: "test-results/pages-mobile.png", fullPage: true });
});
