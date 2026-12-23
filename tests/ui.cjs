const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const { chromium } = require("playwright");

const base = process.env.UI_BASE_URL || "http://127.0.0.1:3300";
let browser;
const errors = [];
const operations = Array.from({ length: 6 }, (_, index) => ({
  roomAlias: `운영 객실 A-${String(index + 1).padStart(2, "0")}`,
  workDate: "2026-08-19",
  status: index % 2 ? "청소 완료" : "검수 완료",
  checkoutTime: "11:00",
  completedTime: "14:30",
}));
const payload = (count = 123456, items = operations) => ({
  ok: true,
  totalCount: count,
  recordCount: { preSystem: 20000, system: count - 20000, total: count },
  recentOperations: items,
  items,
  asOfDate: "2026-08-19",
});
async function makePage(options = {}, data = payload()) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    ...options,
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  let response = data;
  let requests = 0;
  await page.route("**/api/data", (route) => {
    requests++;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(response),
    });
  });
  await page.goto(base, { waitUntil: "networkidle" });
  return {
    page,
    context,
    update: async (next) => {
      response = next;
      const previous = requests;
      await page.evaluate(() =>
        document.dispatchEvent(new Event("visibilitychange")),
      );
      await page.waitForFunction(() => true);
      for (let i = 0; requests === previous && i < 20; i++)
        await page.waitForTimeout(25);
      assert.ok(
        requests > previous,
        "a real polling request consumed the test response",
      );
    },
  };
}
const style = (locator, property) =>
  locator.evaluate((node, p) => getComputedStyle(node)[p], property);
const y = (page) =>
  page
    .locator(".record-conveyor-track")
    .evaluate(
      (node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42,
    );

before(async () => {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH ||
      (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    headless: true,
    args: ["--no-sandbox"],
  });
});
after(async () => {
  await browser?.close();
  assert.deepEqual(errors, [], "no browser runtime errors");
});

test("PC, tablet and mobile: responsive layout, images, navigation and tap targets", async () => {
  for (const width of [1440, 1024, 834, 768, 767, 390, 320]) {
    const { page, context } = await makePage({
      viewport: { width, height: 900 },
      isMobile: width < 768,
      hasTouch: width < 768,
    });
    assert.equal(await page.locator("h1").count(), 1);
    assert.ok(await page.locator("h1").isVisible());
    assert.ok(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
      `no horizontal overflow at ${width}px`,
    );
    assert.equal(await page.locator(".showcase-media").count(), 4);
    for (const image of await page.locator("img:visible").all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((node) => node.decode());
      assert.ok(await image.evaluate((node) => node.naturalWidth > 0));
    }
    assert.equal(await page.locator(".quote-action:disabled").count(), 2);
    assert.equal(
      await style(page.locator(".quote-action").first(), "transitionDuration"),
      "0s",
    );
    for (const link of await page.locator('a[href^="#"]').all()) {
      const href = await link.getAttribute("href");
      assert.equal(
        await page.locator(href).count(),
        1,
        `anchor ${href} resolves`,
      );
    }
    const faq = page.locator(".faq-trigger").first();
    await faq.scrollIntoViewIfNeeded();
    if (width < 768) await faq.tap();
    else await faq.click();
    assert.equal(await faq.getAttribute("aria-expanded"), "true");
    assert.ok((await faq.boundingBox()).height >= 44);
    await context.close();
  }
});

test("FAQ: 250ms both ways, natural content height, interruption and keyboard", async () => {
  const { page, context } = await makePage();
  const head = page.locator(".faq-trigger").first();
  const panel = page.locator(".t-acc-panel").first();
  await head.scrollIntoViewIfNeeded();
  await head.focus();
  await page.keyboard.press("Enter");
  assert.equal(await head.getAttribute("aria-expanded"), "true");
  assert.equal(await style(panel, "transitionDuration"), "0.25s");
  await page.waitForTimeout(300);
  const expanded = (await panel.boundingBox()).height;
  assert.ok(expanded > 40);
  await page.keyboard.press("Space");
  assert.equal(await head.getAttribute("aria-expanded"), "false");
  assert.equal(await style(panel, "transitionDuration"), "0.25s");
  for (let i = 0; i < 9; i++) {
    await head.click();
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(300);
  assert.equal(await head.getAttribute("aria-expanded"), "true");
  assert.ok(Math.abs((await panel.boundingBox()).height - expanded) < 1);
  await head.click();
  await page.waitForTimeout(300);
  assert.equal((await panel.boundingBox()).height, 0);
  assert.equal(await panel.getAttribute("inert"), "");
  await context.close();
});

test("modal: opening/closing, backdrop, Esc, focus trap/return, scroll lock and stable layout", async () => {
  const { page, context } = await makePage();
  const trigger = page.locator(".showcase-media").first();
  const dialog = page.locator("dialog").first();
  await trigger.scrollIntoViewIfNeeded();
  const left = (await trigger.boundingBox()).x;
  await trigger.click();
  await page.waitForFunction(
    () => document.querySelector("dialog").dataset.phase === "open",
  );
  assert.equal(await style(dialog, "transitionDuration"), "0.25s");
  assert.equal(
    await page.evaluate(() => document.body.style.overflow),
    "hidden",
  );
  assert.ok(Math.abs((await trigger.boundingBox()).x - left) < 1);
  assert.equal(
    await page.evaluate(() =>
      document.activeElement?.getAttribute("aria-label"),
    ),
    "확대 이미지 닫기",
  );
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  assert.ok(
    await page.evaluate(() =>
      document.querySelector("dialog").contains(document.activeElement),
    ),
  );
  await page.keyboard.press("Escape");
  assert.equal(await dialog.getAttribute("data-phase"), "closing");
  assert.equal(
    await dialog.getAttribute("open"),
    "",
    "dialog stays in the top layer during exit",
  );
  await page.waitForFunction(() => !document.querySelector("dialog").open);
  assert.equal(await page.evaluate(() => document.body.style.overflow), "");
  assert.ok(await trigger.evaluate((node) => node === document.activeElement));
  for (let i = 0; i < 3; i++) {
    await trigger.click();
    await page.waitForTimeout(70);
    await dialog.getByRole("button", { name: "확대 이미지 닫기" }).click();
    await page.waitForFunction(() => !document.querySelector("dialog").open);
  }
  await trigger.click();
  await page.waitForTimeout(300);
  await page.mouse.click(2, 110);
  await page.waitForFunction(() => !document.querySelector("dialog").open);
  await context.close();
});

test("counter: viewport-only 1.5s count-up once, fixed width and subtle subsequent updates", async () => {
  const { page, context, update } = await makePage();
  const number = page.locator(".stat-number");
  assert.equal(await number.getAttribute("data-value"), "0");
  assert.equal(await number.getAttribute("data-count-state"), "waiting");
  await number.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  let value = Number(await number.getAttribute("data-value"));
  assert.ok(value > 0 && value < 123456);
  const unitLeft = (await page.locator(".stat-unit").boundingBox()).x;
  await page.waitForTimeout(500);
  value = Number(await number.getAttribute("data-value"));
  assert.ok(value > 0 && value < 123456, "still counting before 1.5s");
  assert.ok(
    Math.abs((await page.locator(".stat-unit").boundingBox()).x - unitLeft) < 1,
  );
  assert.ok(
    (await page.locator(".record-summary [aria-live]").textContent()).includes(
      "123,456",
    ),
  );
  await page.waitForFunction(
    () =>
      document.querySelector(".stat-number").dataset.countState === "complete",
  );
  assert.equal(await number.getAttribute("data-value"), "123456");
  await page.locator("h1").scrollIntoViewIfNeeded();
  await number.scrollIntoViewIfNeeded();
  assert.equal(await number.getAttribute("data-value"), "123456");
  await update(payload(123457));
  await page.waitForFunction(
    () => document.querySelector(".stat-number").dataset.value === "123457",
  );
  assert.equal(
    await page.locator(".t-subtle-slot").count(),
    1,
    "only the changed digit animates",
  );
  await context.close();
});

test("records: seamless mirrored groups, pause/resume, readable manual list, live add/remove and empty state", async () => {
  const { page, context, update } = await makePage();
  await page.locator(".record-activity").scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  assert.equal(
    await page.locator(".record-row[data-new]").count(),
    0,
    "no entrance on initial data",
  );
  assert.equal(
    await page.locator(".record-mirror:not([aria-hidden])").count(),
    0,
  );
  assert.equal(
    await page.locator(".record-row.is-clone:not([aria-hidden])").count(),
    0,
  );
  const groups = await page
    .locator(".record-conveyor-list")
    .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().height));
  assert.ok(Math.abs(groups[0] - groups[1]) < 0.1);
  const before = await y(page);
  await page.waitForTimeout(250);
  assert.ok((await y(page)) < before);
  const pause = page.getByRole("button", { name: "자동 스크롤 일시정지" });
  await pause.click();
  await page.waitForTimeout(50);
  const stopped = await y(page);
  await page.waitForTimeout(220);
  assert.ok(Math.abs((await y(page)) - stopped) < 0.5);
  await page.getByRole("button", { name: "자동 스크롤 재개" }).click();
  await page.getByRole("button", { name: "목록으로 보기" }).click();
  assert.equal(await page.locator(".record-mirror").count(), 0);
  assert.equal(
    await page.locator(".record-conveyor").getAttribute("data-manual"),
    "true",
  );
  await page.locator(".record-conveyor").evaluate((n) => {
    n.scrollTop = n.scrollHeight;
  });
  assert.ok(
    await page.locator(".record-conveyor").evaluate((n) => n.scrollTop > 0),
  );
  const added = { ...operations[0], roomAlias: "운영 객실 B-01" };
  await update(payload(123457, [added, ...operations.slice(0, -1)]));
  await page.waitForFunction(
    () =>
      document.querySelectorAll('.record-row[data-new][data-state="open"]')
        .length === 1,
  );
  assert.equal(
    await page.locator('.record-row[data-state="closed"]').count(),
    1,
    "removed item remains for its exit",
  );
  await page.waitForTimeout(500);
  assert.equal(await page.locator(".record-row").count(), 6);
  assert.equal(
    await page.locator('.record-row[data-state="closed"]').count(),
    0,
  );
  await update(payload(123457, []));
  await page.waitForTimeout(500);
  assert.equal(await page.locator(".record-row").count(), 0);
  assert.ok(await page.getByText("표시할 최근 업무가 없습니다.").isVisible());
  await context.close();
});

test("records: accelerated full wraps preserve identical seam geometry", async () => {
  const { page, context } = await makePage();
  await page.evaluate(() =>
    document.documentElement.style.setProperty("--records-speed", "1800"),
  );
  await page.getByRole("button", { name: "자동 스크롤 일시정지" }).click();
  await page.getByRole("button", { name: "자동 스크롤 재개" }).click();
  await page.mouse.move(0, 0);
  const samples = await page.evaluate(async () => {
    const track = document.querySelector(".record-conveyor-track");
    const height = document
      .querySelector(".record-conveyor-list")
      .getBoundingClientRect().height;
    const positions = [];
    for (let i = 0; i < 75; i++) {
      await new Promise(requestAnimationFrame);
      positions.push(
        -new DOMMatrixReadOnly(getComputedStyle(track).transform).m42,
      );
    }
    return { height, positions };
  });
  let wraps = 0;
  for (let i = 1; i < samples.positions.length; i++) {
    const change = samples.positions[i] - samples.positions[i - 1];
    if (change < 0) wraps++;
    const travel = (change + samples.height) % samples.height;
    assert.ok(travel < 120, `no extra jump at seam: ${travel}`);
  }
  assert.ok(wraps >= 2, "observed at least two full wrap boundaries");
  await context.close();
});

test("reduced motion: final count immediately, readable records, no spatial FAQ/modal/press motion", async () => {
  const { page, context } = await makePage({
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  assert.equal(
    await page.locator(".stat-number").getAttribute("data-value"),
    "123456",
  );
  assert.equal(
    await page.locator(".record-conveyor").getAttribute("data-manual"),
    "true",
  );
  assert.equal(await page.locator(".record-mirror").count(), 0);
  assert.equal(
    await style(page.locator(".record-conveyor-track"), "transform"),
    "none",
  );
  await page.locator(".faq-trigger").first().tap();
  assert.equal(
    await style(page.locator(".t-acc-panel").first(), "transitionDuration"),
    "0s",
  );
  await page.locator(".showcase-media").first().tap();
  assert.ok(await page.locator("dialog").first().evaluate((node) => {
    const transform = getComputedStyle(node).transform;
    return transform === "none" || new DOMMatrixReadOnly(transform).isIdentity;
  }), "reduced-motion dialog has no spatial transform");
  await page.getByRole("button", { name: "원본 크기로 확대" }).tap();
  assert.ok(
    await page
      .locator(".showcase-dialog-viewport")
      .first()
      .evaluate((node) => node.scrollWidth > node.clientWidth),
  );
  await page
    .locator(".showcase-dialog-viewport")
    .first()
    .evaluate((node) => {
      node.scrollLeft = 150;
    });
  assert.ok(
    await page
      .locator(".showcase-dialog-viewport")
      .first()
      .evaluate((node) => node.scrollLeft > 0),
  );
  await page.getByRole("button", { name: "화면에 맞추기" }).tap();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog").open);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator(".stat-number").scrollIntoViewIfNeeded();
  assert.equal(
    await page.locator(".stat-number").getAttribute("data-value"),
    "123456",
    "preference changes do not restart the count",
  );
  await context.close();
});

test("actual service health and /data page remain functional without mocked server routes", async () => {
  const response = await fetch(`${base}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ok: true,
    service: "tenacierge_landing",
  });
  assert.equal((await fetch(`${base}/data`)).status, 200);
});
