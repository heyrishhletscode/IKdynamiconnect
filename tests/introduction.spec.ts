import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";

const home = process.env.PUBLIC_TEST_URL ? `${process.env.PUBLIC_TEST_URL.replace(/\/$/, "")}/` : "/";

test("keyboard and touch open the office sector displays", async ({ page, browser }) => {
  await page.goto(home);
  await expect(page.locator(".globe-label-cloud")).not.toBeVisible();
  await page.locator(".globe-canvas").focus();
  await expect(page.locator(".globe-label-cloud")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(".globe-label-telecom")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".globe-label-telecom")).not.toBeVisible();
  await expect(page.locator(".nav-sector")).not.toBeFocused();
  await page.close();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  try {
    const touch = await context.newPage();
    await touch.goto(new URL(home, "http://127.0.0.1:3010").href);
    await expect(touch.locator(".globe-label-cloud")).not.toBeVisible();
    await touch.locator(".globe-canvas").tap();
    await expect(touch.locator(".globe-label-cloud")).toBeVisible();
    await touch.locator(".globe-label-cloud").tap();
    await expect(touch.getByRole("heading", { level: 1 })).toHaveText("Your ambition. Without the ceiling.");
  } finally {
    await context.close();
  }
});

test("intro, founder photo and partner drafts persist and export without publishing", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const posts: string[] = [];
  page.on("request", (request) => { if (request.method() === "POST") posts.push(request.url()); });
  await page.goto(home);
  await page.getByRole("button", { name: "Edit this introduction" }).click();
  await page.getByRole("textbox", { name: "Introduction heading", exact: true }).fill("A connected future.");
  await page.getByRole("textbox", { name: "Company introduction", exact: true }).fill("A sample introduction for a browser-local client review, covering telecom and cloud services.");
  await page.getByLabel("Founder name", { exact: true }).fill("Preview Founder");
  await page.getByLabel("Founder role", { exact: true }).fill("Role for review");
  await page.getByRole("textbox", { name: "Founder introduction", exact: true }).fill("A sample founder message for this local draft.");
  await page.getByLabel("Add founder photo", { exact: true }).setInputFiles(path.join(process.cwd(), "public", "brand-logo.png"));
  await expect(page.getByRole("img", { name: "Portrait of Preview Founder" })).toBeVisible();
  await page.getByLabel("Partner 1 name", { exact: true }).fill("Preview Partner");
  await page.getByLabel("Partner 1 logo", { exact: true }).setInputFiles(path.join(process.cwd(), "public", "brand-logo.png"));
  await expect(page.getByRole("img", { name: "Preview Partner logo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save draft", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("saved on this browser only");
  await page.reload();
  await expect(page.getByRole("heading", { name: "A connected future.", exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "Portrait of Preview Founder" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Preview Partner", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Edit this introduction" }).click();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download draft", exact: true }).click();
  const download = await downloaded;
  const file = await download.path();
  expect(file).not.toBeNull();
  const draft = JSON.parse(await readFile(file!, "utf8"));
  await download.delete();
  expect(draft).toMatchObject({ introTitle: "A connected future.", founderName: "Preview Founder" });
  expect(draft.founderPhoto).toMatch(/^data:image\/(?:webp|png);base64,/);
  expect(draft.partners[0].image).toMatch(/^data:image\/(?:webp|png);base64,/);
  const other = await browser.newContext({ reducedMotion: "reduce" });
  try {
    const visitor = await other.newPage();
    await visitor.goto(new URL(home, "http://127.0.0.1:3010").href);
    await expect(visitor.getByRole("heading", { name: /One connection/ })).toBeVisible();
    await expect(visitor.getByRole("img", { name: "Portrait of Preview Founder" })).toHaveCount(0);
  } finally {
    await other.close();
  }
  await page.getByLabel("Import homepage draft").setInputFiles({ name: "homepage-content.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ ...draft, introTitle: "Imported introduction." })) });
  await expect(page.getByRole("textbox", { name: "Introduction heading", exact: true })).toHaveValue("Imported introduction.");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset to published" }).click();
  await expect(page.getByLabel("Founder name", { exact: true })).toHaveValue("");
  expect(posts).toEqual([]);
});

test("invalid draft imports do not replace content, and storage failures are explicit", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () { throw new DOMException("Storage full", "QuotaExceededError"); };
  });
  await page.goto(home);
  await page.getByRole("button", { name: "Edit this introduction" }).click();
  const original = await page.getByRole("textbox", { name: "Introduction heading", exact: true }).inputValue();
  await page.getByLabel("Import homepage draft").setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from('{"founderPhoto":"javascript:alert(1)"}') });
  await expect(page.locator(".company-introduction").getByRole("alert")).toContainText("not a valid");
  await expect(page.getByRole("textbox", { name: "Introduction heading", exact: true })).toHaveValue(original);
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(page.locator(".company-introduction").getByRole("alert")).toContainText("could not be saved");
  await expect(page.getByRole("status")).toHaveCount(0);
});

test("reading chapters pin the heading and all introduction motion can be paused", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(home);
  const watermark = page.locator(".reading-watermark");
  await expect(watermark).toHaveAttribute("src", /brand-seal\.png$/);
  await expect(watermark).toHaveCSS("opacity", "0.045");
  await expect(watermark).toHaveJSProperty("naturalWidth", 512);
  const storyTop = await page.locator(".introduction-story").evaluate((element) => scrollY + element.getBoundingClientRect().top);
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), storyTop + 120);
  const first = await page.locator(".intro-heading-sticky").boundingBox();
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), storyTop + 240);
  const second = await page.locator(".intro-heading-sticky").boundingBox();
  expect(first).not.toBeNull();
  expect(second).not.toBeNull();
  expect(Math.abs(first!.y - second!.y)).toBeLessThan(3);
  await expect(page.locator(".globe-gateway")).toHaveAttribute("data-journey-phase", "introduction");
  await page.getByRole("button", { name: "Pause introduction motion", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  await expect(page.locator(".connection-ribbon-track")).toHaveCSS("animation-play-state", "paused");
  await expect(page.locator(".intro-reading-chapter").first()).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Resume introduction motion", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Introduction reduced motion enabled", exact: true })).toBeDisabled();
  await expect(page.locator(".connection-ribbon-track")).toHaveCSS("animation-name", "none");
});

test("icon-led hover choices and the branded globe asset load without changing sectors", async ({ page }) => {
  const assets: string[] = [];
  page.on("response", (response) => { if (response.url().includes("brand-engraving.png") && response.ok()) assets.push(response.url()); });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(home);
  await expect(page.locator(".globe-canvas")).toHaveClass(/is-ready/);
  await expect(page.locator(".globe-label-telecom")).not.toBeVisible();
  await page.locator(".globe-canvas").focus();
  await expect(page.locator(".sector-orbit-icon")).toHaveCount(4);
  await expect.poll(async () => (await page.locator(".sector-orbit-icon").first().boundingBox())!.width).toBeGreaterThanOrEqual(56);
  await page.getByRole("button", { name: "Pause page motion", exact: true }).click();
  await page.screenshot({ path: "test-results/branded-globe-hover.png" });
  expect(assets.length).toBeGreaterThan(0);
  await page.locator(".globe-label-fintech").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Move forward. With more clarity.");
});

test("the office walk-through enters the globe portal and reveals the homepage", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(home);
  await expect(page.locator(".globe-canvas")).toHaveClass(/is-ready/);
  await expect(page.locator(".globe-core img")).toHaveAttribute("src", /brand-engraving\.png$/);
  const positions = await page.locator(".globe-gateway").evaluate((element) => {
    const header = document.querySelector(".site-header")!.getBoundingClientRect().height;
    const box = element.getBoundingClientRect();
    return { start: scrollY + box.top - header, distance: box.height - (innerHeight - header) };
  });
  await page.screenshot({ path: "test-results/office-entry.png" });
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), positions.start + positions.distance * 0.22);
  await expect(page.locator(".globe-gateway")).toHaveAttribute("data-journey-phase", "office");
  await page.waitForTimeout(700);
  await page.screenshot({ path: "test-results/office-walk.png" });
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), positions.start + positions.distance * 0.64);
  await expect(page.locator(".globe-gateway")).toHaveAttribute("data-journey-phase", "india");
  await expect(page.locator(".india-caption")).toHaveCSS("opacity", "1");
  await expect(page.locator(".globe-canvas")).toBeDisabled();
  await expect(page.locator(".globe-label-cloud")).not.toBeVisible();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "test-results/portal-focus.png" });
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), positions.start + positions.distance * 0.86);
  await expect(page.locator(".globe-gateway")).toHaveAttribute("data-journey-phase", "burst");
  await page.waitForTimeout(700);
  await page.screenshot({ path: "test-results/portal-burst.png" });
  await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), positions.start + positions.distance);
  await expect(page.locator(".globe-gateway")).toHaveAttribute("data-journey-phase", "introduction");
  expect(await page.locator("#about").evaluate((element) => element.getBoundingClientRect().top)).toBeLessThan(600);
  await page.getByRole("button", { name: "Edit this introduction" }).click();
  await expect(page.getByRole("textbox", { name: "Introduction heading", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Finish editing" }).click();
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator(".globe-gateway")).toHaveAttribute("data-journey-phase", "orbit");
  await expect(page.locator(".globe-canvas")).toBeEnabled();
  await page.locator(".globe-canvas").focus();
  await expect(page.locator(".globe-label-cloud")).toBeVisible();
  expect(errors).toEqual([]);
});
