import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";

const home = process.env.PUBLIC_TEST_URL ? `${process.env.PUBLIC_TEST_URL.replace(/\/$/, "")}/` : "/";

test("keyboard and touch open sector choices without replacing the globe-only landing", async ({ page, browser }) => {
  await page.goto(home);
  await expect(page.locator(".globe-label-cloud")).not.toBeVisible();
  await page.locator(".globe-canvas").focus();
  await expect(page.locator(".globe-label-cloud")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(".globe-label-telecom")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".globe-label-telecom")).not.toBeVisible();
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
  const other = await browser.newContext();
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
