import { expect, test } from "@playwright/test";

const VALID_ROUTES = [
  "/",
  "/about",
  "/projects",
  "/archive",
  "/profile",
  "/contact",
];

test.describe("CHKDSK // SIDE-B Production QA", () => {
  test("Gate 1 & 2: HTTP 404 for missing routes and HTTP 200 for valid routes + static assets", async ({
    page,
    request,
  }) => {
    for (const route of VALID_ROUTES) {
      const res = await request.get(route);
      expect(res.status(), `${route} should return HTTP 200`).toBe(200);
    }

    const favRes = await request.get("/favicon.ico");
    expect(favRes.status(), "/favicon.ico should return HTTP 200").toBe(200);

    for (const missing of ["/nope", "/deep/missing/route", "/random-missing-page"]) {
      const assetFailures: string[] = [];
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on("response", (res) => {
        const url = new URL(res.url());
        if (url.pathname !== missing && res.status() >= 400) {
          assetFailures.push(`${res.status()} ${url.pathname}`);
        }
      });
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", (err) => pageErrors.push(err.message));

      const docResponse = await page.goto(missing, {
        waitUntil: "networkidle",
      });
      expect(docResponse?.status(), `${missing} must return HTTP 404`).toBe(
        404
      );
      await expect(
        page.getByRole("heading", {
          name: /SECTOR 404/i,
        })
      ).toBeVisible();

      expect(assetFailures, "No static asset should fail").toEqual([]);
      // Next.js logs a standard 404 resource load message in browser console for 404 doc responses;
      // ensure there are no uncaught JS/React errors.
      expect(pageErrors, "No uncaught page errors").toEqual([]);
      const non404ConsoleErrors = consoleErrors.filter(
        (t) => !t.includes("404")
      );
      expect(non404ConsoleErrors, "No unexpected console errors").toEqual([]);
    }
  });

  test("Desktop 1440px: Floppy swap (F2), sector salvage, URL recovery, file explorer, keyboard nav, audio, and Home", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // Start on / so history exists for Escape test later
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /SIDE-B RETRO ARCHIVE/i })
    ).toBeVisible();

    // Navigate to a typo URL to test intelligent URL recovery
    const res = await page.goto("/archvie");
    expect(res?.status()).toBe(404);

    // 1. Intelligent URL recovery suggests /archive first
    const recoverySection = page.locator("text=INTELLIGENT ROUTE RECOVERY").locator("..");
    await expect(recoverySection.locator("a").first()).toContainText("/archive");

    // 2. Audio starts muted and toggles cleanly
    const audioBtn = page.getByRole("button", { name: /AUDIO: MUTED/i });
    await expect(audioBtn).toBeVisible();
    await page.keyboard.press("m");
    await expect(
      page.getByRole("button", { name: /AUDIO: ON/i })
    ).toBeVisible();
    await page.keyboard.press("m");
    await expect(
      page.getByRole("button", { name: /AUDIO: MUTED/i })
    ).toBeVisible();

    // 3. File explorer: ArrowDown moves cursor to /about, clicking README.TXT previews it
    const listbox = page.getByRole("listbox", {
      name: "Surviving disk directory",
    });
    await expect(listbox.locator("li").first()).toContainText("█");
    await page.keyboard.press("ArrowDown");
    await expect(listbox.locator("li").nth(1)).toContainText("█");
    await page.keyboard.press("ArrowUp");
    await expect(listbox.locator("li").first()).toContainText("█");

    await page.getByRole("button", { name: /README/i }).click();
    await expect(page.getByText("PREVIEW: README.TXT")).toBeVisible();

    // 4. Tab key focuses interactive elements visibly
    await page.keyboard.press("Tab");
    const activeTag = await page.evaluate(
      () => document.activeElement?.tagName ?? ""
    );
    expect(["A", "BUTTON", "INPUT"]).toContain(activeTag);

    // 5. Floppy disk swap via F2 (blur input first so global F2 handles it)
    await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
    await page.keyboard.press("F2");
    await expect(page.getByText("DISK B: BACKUP")).toBeVisible();
    await expect(page.getByText("SALVAGED: 0/3")).toBeVisible();

    // Wait for scan to finish and salvageable sectors to appear
    const s12 = page.getByRole("button", { name: /Salvage sector 12/i });
    await expect(s12).toBeVisible({ timeout: 5000 });
    await s12.click();
    await page.getByRole("button", { name: /Salvage sector 27/i }).click();
    await page.getByRole("button", { name: /Salvage sector 44/i }).click();

    await expect(page.getByText("SALVAGED: 3/3")).toBeVisible();
    const completionDialog = page.getByRole("dialog", { name: /Recovery complete/i });
    await expect(completionDialog).toBeVisible();
    await page.getByRole("button", { name: /CONTINUE TO RECOVERED FILES/i }).click();
    await expect(completionDialog).not.toBeVisible();
    await expect(page.getByText("SALVAGE COMPLETE")).toBeVisible();
    await expect(
      page.getByText("PREVIEW: RECOVERY_1998.TXT")
    ).toBeVisible();

    // Reset back to Side-A with F2
    await page.keyboard.press("F2");
    await expect(page.getByText("DISK A: PRIMARY")).toBeVisible();

    // 6. Enter on selected route (/) navigates Home
    // Move selection back to first item (/) and press Enter with body focused
    await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/$/);

    // 7. F1 opens Help overlay and Escape closes it; H returns Home
    await page.goto("/nope", { waitUntil: "networkidle" });
    await page.keyboard.press("F1");
    const helpDialog = page.getByRole("dialog", { name: /CHKDSK help and shortcuts/i });
    await expect(helpDialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(helpDialog).not.toBeVisible();
    await page.keyboard.press("h");
    await expect(page).toHaveURL(/\/$/);

    // Visit /about then /nope so Escape goes back to /about
    await page.goto("/about", { waitUntil: "networkidle" });
    await page.goto("/nope", { waitUntil: "networkidle" });
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL(/\/about$/);

    expect(pageErrors).toEqual([]);
  });

  test("Mobile 360px: Touch interactions, no horizontal overflow, and Home recovery", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();

    const res = await page.goto("/deep/missing/route");
    expect(res?.status()).toBe(404);

    // Check zero horizontal overflow
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow, "Mobile 360px should have no horizontal overflow").toBe(
      false
    );

    // Tap Insert Side-B
    await page
      .getByRole("button", { name: /INSERT DISK SIDE-B/i })
      .tap();
    await expect(page.getByText("DISK B: BACKUP")).toBeVisible();

    // Tap all 3 salvage sectors
    const s12 = page.getByRole("button", { name: /Salvage sector 12/i });
    await expect(s12).toBeVisible({ timeout: 5000 });
    await s12.tap();
    await page.getByRole("button", { name: /Salvage sector 27/i }).tap();
    await page.getByRole("button", { name: /Salvage sector 44/i }).tap();
    const completionDialog = page.getByRole("dialog", { name: /Recovery complete/i });
    await expect(completionDialog).toBeVisible();
    await page.getByRole("button", { name: /CONTINUE TO RECOVERED FILES/i }).tap();
    await expect(page.getByText("SALVAGE COMPLETE")).toBeVisible();

    // Tap Return to Root (/)
    await page.getByRole("link", { name: /Return to Root/i }).tap();
    await expect(page).toHaveURL(/\/$/);

    await context.close();
  });

  test("Side-B damage map: 6 sector cells exist and salvageable sectors trigger RECOVERY_1998.TXT", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/nope", { waitUntil: "networkidle" });

    // Skip boot button works if boot is still running
    const skipBtn = page.getByRole("button", { name: /SKIP BOOT/i });
    if (await skipBtn.isVisible()) {
      await skipBtn.click();
    }
    await expect(page.getByText(/POST OK/i)).toBeVisible();

    // Damage Sector Report should be visible with 6 interactive cells
    const damageReport = page.getByText("DAMAGE SECTOR REPORT").locator("..").locator("..");
    await expect(damageReport).toBeVisible();
    await expect(damageReport.getByRole("button")).toHaveCount(6);
    await expect(damageReport.getByText("BAD INODE")).toBeVisible();
    await expect(damageReport.getByText("MISSING DIR")).toBeVisible();
    await expect(damageReport.getByText("S-404")).toBeVisible();
    await expect(damageReport.getByText("ORPHAN #12")).toBeVisible();
    await expect(damageReport.getByText("ORPHAN #27")).toBeVisible();
    await expect(damageReport.getByText("ORPHAN #44")).toBeVisible();

    // Clicking a damaged sector on Side-A shows diagnostic readout
    await damageReport.getByRole("button", { name: /BAD INODE/i }).click();
    await expect(damageReport.getByText(/UNRECOVERABLE/i)).toBeVisible();

    // Press F2 to insert Side-B
    await page.keyboard.press("F2");
    await expect(page.getByText("DISK B: BACKUP")).toBeVisible();

    // Wait for scan to finish and verify HEALTHY state on Side-B
    const orphan12 = page.getByRole("button", { name: /Salvage ORPHAN #12/i });
    await expect(orphan12).toBeVisible({ timeout: 5000 });
    await expect(damageReport.getByRole("button", { name: /MISSING DIR.*HEALTHY/i })).toBeVisible();

    // Salvage via the 6-sector damage map buttons
    await orphan12.click();
    await page.getByRole("button", { name: /Salvage ORPHAN #27/i }).click();
    await page.getByRole("button", { name: /Salvage ORPHAN #44/i }).click();

    await expect(page.getByRole("dialog", { name: /Recovery complete/i })).toBeVisible();
    await page.getByRole("button", { name: /CONTINUE TO RECOVERED FILES/i }).click();
    await expect(page.getByText("SALVAGE COMPLETE")).toBeVisible();
    await expect(page.getByText("PREVIEW: RECOVERY_1998.TXT")).toBeVisible();

    // Completing recovery also unlocks SYSOP.LOG in the directory
    const dirList = page.getByRole("listbox", { name: "Surviving disk directory" });
    await expect(dirList.getByText("SYSOP", { exact: true })).toBeVisible();
  });

  test("SYSOP Easter egg: Konami sequence unlocks SYSOP.LOG in directory and shows modal", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/nope", { waitUntil: "networkidle" });

    // Verify SYSOP is not in directory before sequence
    const dirList = page.getByRole("listbox", { name: "Surviving disk directory" });
    await expect(dirList.getByText("SYSOP", { exact: true })).not.toBeVisible();

    // Enter the Konami sequence: ↑↑↓↓←→ba
    const seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","b","a"];
    for (const key of seq) {
      await page.keyboard.press(key);
    }

    // Modal opens automatically and SYSOP appears in directory
    const modal = page.getByRole("dialog", { name: "SYSOP private log" });
    await expect(modal).toBeVisible({ timeout: 3000 });
    await expect(dirList.getByText("SYSOP", { exact: true })).toBeVisible();

    // Close with Escape
    await page.keyboard.press("Escape");
    await expect(modal).not.toBeVisible();

    // Reopen by clicking SYSOP in directory
    await page.getByRole("button", { name: /\[LOG\] SYSOP/i }).click();
    await expect(page.getByText("PREVIEW: SYSOP.LOG")).toBeVisible();
  });

  test("Keyboard F2 guards: ignores inputs/textareas, blocks duplicate triggers during scan, and preserves button", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/nope", { waitUntil: "networkidle" });

    // Inject temporary input and focus it; F2 must NOT flip disk
    await page.evaluate(() => {
      const input = document.createElement("input");
      input.id = "temp-test-input";
      document.body.appendChild(input);
      input.focus();
    });
    await page.keyboard.press("F2");
    await expect(page.getByText("DISK A: PRIMARY")).toBeVisible();

    // Remove input and blur so page has normal focus
    await page.evaluate(() => {
      document.getElementById("temp-test-input")?.remove();
    });

    // Press F2 while focused on a button inside the UI; must trigger Side-B
    await page.getByRole("button", { name: /AUDIO: MUTED/i }).focus();
    await page.keyboard.press("F2");
    await expect(page.getByText("DISK B: BACKUP")).toBeVisible();

    // During scan, pressing F2 again must NOT eject or interrupt scan
    const flipBtn = page.getByRole("button", { name: /Eject and reset to Disk Side-A/i });
    await expect(flipBtn).toBeDisabled();
    await page.keyboard.press("F2");
    await expect(page.getByText("DISK B: BACKUP")).toBeVisible();

    // Wait for scan to finish, then button becomes enabled and works
    await expect(flipBtn).toBeEnabled({ timeout: 5000 });
    await flipBtn.click();
    await expect(page.getByText("DISK A: PRIMARY")).toBeVisible();
  });

  test("Interactive terminal commands, history, SYSOP command, and sector reset", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/nope", { waitUntil: "networkidle" });

    const cmdInput = page.getByLabel("Recovery terminal command input");
    await cmdInput.click();

    // Unknown command
    await cmdInput.fill("FOOBAR");
    await cmdInput.press("Enter");
    await expect(page.getByText(/BAD COMMAND OR FILE NAME: "FOOBAR"/i)).toBeVisible();

    // HELP command
    await cmdInput.fill("HELP");
    await cmdInput.press("Enter");
    await expect(page.getByText(/COMMANDS: HELP, DIR, LS, SCAN, RECOVER/i)).toBeVisible();

    // ArrowUp recalls previous command (HELP)
    await cmdInput.press("ArrowUp");
    await expect(cmdInput).toHaveValue("HELP");

    // Pressing F2 while typing inside terminal input must NOT flip disk
    await cmdInput.press("F2");
    await expect(page.getByText("DISK A: PRIMARY")).toBeVisible();

    // SCAN command inserts Side-B and shows 100% detection bar
    await cmdInput.fill("SCAN");
    await cmdInput.press("Enter");
    await expect(page.getByText("DISK B: BACKUP")).toBeVisible();
    await expect(page.getByText(/DETECTED: 3\.5" VOLUME SIDE-B/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Salvage ORPHAN #12/i })).toBeVisible({ timeout: 5000 });

    // RECOVER 12 command salvages sector #12 and reveals RESET SECTORS button
    await cmdInput.fill("RECOVER 12");
    await cmdInput.press("Enter");
    await expect(page.getByText("SALVAGED: 1/3")).toBeVisible({ timeout: 3000 });

    const resetBtn = page.getByRole("button", { name: /RESET SECTORS/i });
    await expect(resetBtn).toBeVisible();
    await resetBtn.click();
    await expect(page.getByText("SALVAGED: 0/3")).toBeVisible();

    // SYSOP command unlocks and opens SYSOP modal
    await cmdInput.fill("SYSOP");
    await cmdInput.press("Enter");
    const sysopModal = page.getByRole("dialog", { name: "SYSOP private log" });
    await expect(sysopModal).toBeVisible();
    await page.getByRole("button", { name: /Close SYSOP log/i }).click();
    await expect(sysopModal).not.toBeVisible();
  });

  test("Accessibility: prefers-reduced-motion mounts Side-B immediately without scan delay", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();

    await page.goto("/nope", { waitUntil: "networkidle" });
    await page.keyboard.press("F2");

    // With reducedMotion: reduce, sectors appear immediately without SCANNING...
    await expect(page.getByText("SIDE-B MOUNTED")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Salvage sector 12/i })
    ).toBeVisible();

    await context.close();
  });

  test("Refresh on missing URL, typo suggestions (/profle, /contcat, /unknown-page), and 768px tablet layout", async ({
    page,
  }) => {
    // 1. Direct nested missing URL + browser refresh preserves custom 404 UI and HTTP 404
    const nestedRes = await page.goto("/deep/missing/route", { waitUntil: "networkidle" });
    expect(nestedRes?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: /SUBDIRECTORY NOT FOUND — SECTOR 404/i })
    ).toBeVisible();

    const reloadRes = await page.reload({ waitUntil: "networkidle" });
    expect(reloadRes?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: /SUBDIRECTORY NOT FOUND — SECTOR 404/i })
    ).toBeVisible();

    // 2. Typo suggestions for /profle, /contcat, and /unknown-page
    for (const [badPath, expectedTarget] of [
      ["/profle", "/profile"],
      ["/contcat", "/contact"],
    ]) {
      const r = await page.goto(badPath, { waitUntil: "networkidle" });
      expect(r?.status()).toBe(404);
      const recoverySection = page.locator("text=INTELLIGENT ROUTE RECOVERY").locator("..");
      await expect(recoverySection.locator("a").first()).toContainText(expectedTarget);
    }

    const unkRes = await page.goto("/unknown-page", { waitUntil: "networkidle" });
    expect(unkRes?.status()).toBe(404);
    await expect(page.getByText("INTELLIGENT ROUTE RECOVERY")).toBeVisible();

    // 3. Tablet 768px layout has zero horizontal overflow
    await page.setViewportSize({ width: 768, height: 1024 });
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(tabletOverflow, "Tablet 768px should have no horizontal overflow").toBe(false);
  });

  test("Forgotten Transmission 1998: 3-frame reconstruction, replay, Escape dismissal, and modal focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/nope", { waitUntil: "networkidle" });

    // Accessibility: verify h1 exists, skip link exists, and every button has an accessible name
    const a11y = await page.evaluate(() => {
      const h1Count = document.querySelectorAll("h1").length;
      const skipHref = document.querySelector('a[href="#chkdsk-main"]')?.getAttribute("href");
      const unnamedButtons = Array.from(document.querySelectorAll("button"))
        .filter((b) => !b.textContent?.trim() && !b.getAttribute("aria-label") && !b.getAttribute("aria-labelledby"))
        .length;
      return { h1Count, skipHref, unnamedButtons };
    });
    expect(a11y.h1Count).toBe(1);
    expect(a11y.skipHref).toBe("#chkdsk-main");
    expect(a11y.unnamedButtons).toBe(0);

    // Insert Side-B and salvage all 3 sectors
    await page.keyboard.press("F2");
    const s12 = page.getByRole("button", { name: /Salvage sector 12/i });
    await expect(s12).toBeVisible({ timeout: 5000 });
    await s12.click();
    await page.getByRole("button", { name: /Salvage sector 27/i }).click();
    await page.getByRole("button", { name: /Salvage sector 44/i }).click();

    // Open Forgotten Transmission from Completion dialog
    const openTransBtn = page.getByRole("button", { name: /OPEN FORGOTTEN TRANSMISSION — 1998/i });
    await expect(openTransBtn).toBeVisible();
    await openTransBtn.click();

    const transDialog = page.getByRole("dialog", { name: /The Forgotten Transmission 1998/i });
    await expect(transDialog).toBeVisible();

    // Focus should be inside the dialog on open
    const focusInDialog = await page.evaluate(() =>
      document.activeElement?.closest('[role="dialog"]')?.getAttribute("aria-label")
    );
    expect(focusInDialog).toBe("The Forgotten Transmission 1998");

    // Lock all 3 frames
    await page.getByRole("button", { name: /Lock FRAME A/i }).click();
    await page.getByRole("button", { name: /Lock FRAME B/i }).click();
    await page.getByRole("button", { name: /Lock FRAME C/i }).click();

    // Final discovery screen appears with SYSOP-01 message
    await expect(page.getByText(/TRANSMISSION #002 \/\/ RECONSTRUCTED/i)).toBeVisible();
    await expect(page.getByText(/Every 404 is just a hallway whose signpost fell off/i)).toBeVisible();

    // Replay resets frames back to 0/3
    await page.getByRole("button", { name: /REPLAY RECONSTRUCTION/i }).click();
    await expect(page.getByText(/FRAMES LOCKED: 0 \/ 3/i)).toBeVisible();

    // Escape closes the transmission modal
    await page.keyboard.press("Escape");
    await expect(transDialog).not.toBeVisible();

    // Reopen via directory DECODE SIGNAL button
    const decodeBtn = page.getByRole("button", { name: /DECODE SIGNAL/i });
    await expect(decodeBtn).toBeVisible();
    await decodeBtn.click();
    await expect(transDialog).toBeVisible();
  });

  test("Accessibility: modal focus trap and background shortcut blocking", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/nope", { waitUntil: "networkidle" });

    // Open help dialog with F1
    await page.keyboard.press("F1");
    const helpDialog = page.getByRole("dialog", { name: /CHKDSK help/i });
    await expect(helpDialog).toBeVisible();

    // Focus must be inside the dialog
    const focusInsideHelp = await page.evaluate(
      () => document.activeElement?.closest('[role="dialog"]') !== null
    );
    expect(focusInsideHelp).toBe(true);

    // Tab from close button must wrap inside the dialog (not escape to background)
    await page.keyboard.press("Tab");
    const focusStillInside = await page.evaluate(
      () => document.activeElement?.closest('[role="dialog"]') !== null
    );
    expect(focusStillInside).toBe(true);

    // Global shortcuts (H) must NOT fire while help modal is open
    const urlBefore = page.url();
    await page.keyboard.press("h");
    await page.waitForTimeout(300);
    expect(page.url()).toBe(urlBefore);

    // Close via Escape
    await page.keyboard.press("Escape");
    await expect(helpDialog).not.toBeVisible();
  });

  test("Accessibility: directory listbox aria-selected", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/nope", { waitUntil: "networkidle" });

    // The first option in the listbox must have aria-selected="true" by default
    const listbox = page.getByRole("listbox", { name: /surviving disk directory/i });
    const firstOption = listbox.getByRole("option").first();
    await expect(firstOption).toHaveAttribute("aria-selected", "true");

    // ArrowDown selects the second option and deselects the first
    await page.keyboard.press("ArrowDown");
    await expect(firstOption).toHaveAttribute("aria-selected", "false");
    const secondOption = listbox.getByRole("option").nth(1);
    await expect(secondOption).toHaveAttribute("aria-selected", "true");
  });

  test("Animations: homepage & 404 execute live CSS animations, drive scan indicators, and zero overflow", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Homepage renders RetroPageShell with active CRT animations
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator(".crt-power-on")).toBeVisible();
    const homeAnims = await page.evaluate(
      () => document.getAnimations().length
    );
    expect(homeAnims).toBeGreaterThan(0);

    // 404 page executes scanlines, light band, circuit grid, and dust animations without overflow
    await page.goto("/missing-animation-check", { waitUntil: "networkidle" });
    await expect(page.locator(".crt-power-on")).toBeVisible();
    await expect(page.locator(".crt-scanlines")).toBeAttached();
    await expect(page.locator(".crt-light-band")).toBeAttached();
    await expect(page.locator(".crt-circuit-grid")).toBeAttached();

    const scanlineAnimName = await page
      .locator(".crt-scanlines")
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(scanlineAnimName).not.toBe("none");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Terminal error command triggers error glitch line
    const termInput = page.getByLabel(/recovery terminal command input/i);
    await termInput.fill("INVALIDCMD");
    await page.getByRole("button", { name: /run recovery terminal command/i }).click();
    await expect(page.locator(".term-error-glitch")).toBeVisible();

    // Inserting Disk Side-B activates drive LED blink, spindle spin, and scanning beam
    await page.getByRole("button", { name: /Insert Disk Side-B/i }).click();
    await expect(page.locator(".drive-led-blink")).toBeVisible();
    await expect(page.locator(".floppy-spindle-spin")).toBeVisible();
    await expect(page.locator(".sector-scan-beam")).toBeVisible();
  });

  test("Animations: prefers-reduced-motion disables scanlines/animations and reveals Transmission immediately", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/reduced-motion-check", { waitUntil: "networkidle" });

    const scanlinesDisplay = await page
      .locator(".crt-scanlines")
      .evaluate((el) => getComputedStyle(el).display);
    expect(scanlinesDisplay).toBe("none");

    const powerOnAnim = await page
      .locator(".crt-power-on")
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(powerOnAnim).toBe("none");

    // Mount Side-B immediately and salvage all 3 sectors
    await page.keyboard.press("F2");
    await expect(page.getByText(/SALVAGED: 0\/3/i)).toBeVisible();
    await page.getByRole("button", { name: "Salvage sector 12" }).click();
    await page.getByRole("button", { name: "Salvage sector 27" }).click();
    await page.getByRole("button", { name: "Salvage sector 44" }).click();

    // Open Forgotten Transmission and lock all 3 frames -> immediate full reveal
    await page.getByRole("button", { name: /OPEN FORGOTTEN TRANSMISSION — 1998/i }).click();
    await page.getByRole("button", { name: /Lock FRAME A \/\/ CARRIER SYNC/i }).click();
    await page.getByRole("button", { name: /Lock FRAME B \/\/ PARITY CHECK/i }).click();
    await page.getByRole("button", { name: /Lock FRAME C \/\/ PAYLOAD DECODE/i }).click();

    await expect(page.getByText(/SYSOP-01 \/\/ NOVEMBER 29, 1998/i)).toBeVisible();
  });

  test("Showcase (/showcase): HTTP 200, interactive INSERT DISK, feature tabs, audit stats, and 360px mobile", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const res = await page.goto("/showcase", { waitUntil: "networkidle" });
    expect(res?.status()).toBe(200);

    // Hero & all sections render cleanly
    await expect(page.getByRole("heading", { name: /SIDE-B \/\/ CHKDSK/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /01 \/\/ PROJECT ORIGIN/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /02 \/\/ INTERACTIVE FEATURES/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /03 \/\/ TECHNOLOGY STACK/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /04 \/\/ DEVELOPMENT TIMELINE/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /05 \/\/ TESTING & QUALITY ASSURANCE/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /06 \/\/ THE FORGOTTEN TRANSMISSION/i })).toBeVisible();

    // Interactive INSERT DISK button mounts Side-B demo
    await page.getByRole("button", { name: /^INSERT DISK$/i }).click();
    await expect(page.getByText(/3 orphaned blocks detected/i)).toBeVisible();

    // Interactive feature tabs & live fuzzy matcher
    const matcherInput = page.getByLabel(/Test missing route path/i);
    await matcherInput.fill("/contcat");
    await expect(page.getByRole("link", { name: /\/contact/i }).first()).toBeVisible();

    await page.getByRole("tab", { name: /Floppy & Sector Salvage/i }).click();
    await expect(page.getByText(/64-BLOCK PLATTER SCAN/i)).toBeVisible();

    // Mobile 360px has zero horizontal overflow
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(200);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });
});
