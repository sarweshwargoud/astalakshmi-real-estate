import { chromium } from "@playwright/test";
import { preview } from "vite";
import { readFileSync, mkdirSync, mkdtempSync } from "node:fs";
import assert from "node:assert/strict";
import { demo } from "../server/demo.mjs";
import { handle } from "../api/estate.mjs";
mkdirSync("tmp", { recursive: true });
const dir = mkdtempSync("tmp/browser-");
const local = demo(dir);
const server = await preview({
  configFile: false,
  preview: { port: 4277, strictPort: true },
  plugins: [
    {
      name: "test",
      configurePreviewServer(s) {
        s.middlewares.use("/api/estate", (req, res) => handle(req, res, local));
      },
    },
  ],
});
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
const page = await b.newPage({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(12000);
const goto = async (path) => {
  await page.goto("http://localhost:4277" + path, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForSelector("main,.signin", { timeout: 20000 });
};
const btn = (name) => page.getByRole("button", { name, exact: true }).first();
const fill = (name, val) =>
  page.getByLabel(name, { exact: true }).first().fill(val);
const shot = async (file) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: "tmp/" + file + ".jpg" });
};
try {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await goto("/");
  const ribbon = page.locator(".ribbonTrack");
  await ribbon.waitFor();
  const ribbonX = await ribbon.evaluate((el) => el.getBoundingClientRect().x);
  await page.waitForFunction(
    (x) =>
      document.querySelector(".ribbonTrack").getBoundingClientRect().x < x - 2,
    ribbonX,
  );
  await btn("Pause service strip").click();
  assert.equal(
    await ribbon.evaluate((el) => getComputedStyle(el).animationPlayState),
    "paused",
  );
  await btn("Play service strip").click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await goto("/");
  await page.locator(".heroBody").waitFor();
  const brand = page.locator(".heroBody .brandHeading");
  assert.equal(
    await brand.locator("h1").textContent(),
    "Ashtalakshmi Infra Developers",
  );
  const follow = page.locator(".socialLinks .instagramLink");
  const chat = page.locator(".socialLinks .whatsapp");
  assert.match(
    await follow.getAttribute("href"),
    /^https:\/\/(www\.)?instagram\.com\//,
  );
  assert.ok(await follow.locator(".instagramGlyph").isVisible());
  assert.ok(await chat.locator(".whatsappGlyph").isVisible());
  assert.ok((await follow.boundingBox()).y < (await chat.boundingBox()).y);
  const whatsapp = await chat.evaluate((button) => {
    const original = window.open;
    let target;
    try {
      window.open = (url) => {
        target = url;
      };
      button.click();
      return target;
    } finally {
      window.open = original;
    }
  });
  const enquiry = new URL(whatsapp);
  assert.equal(enquiry.origin + enquiry.pathname, "https://wa.me/919948357558");
  assert.match(
    enquiry.searchParams.get("text"),
    /Ashtalakshmi Infra Developers/,
  );
  assert.equal(
    await brand.locator(".brandTagline").textContent(),
    "Your Property. Our Priority.",
  );
  await page.waitForTimeout(900);
  await shot("home");
  assert.equal(
    await page
      .locator(".projectHero + .serviceRibbon .ribbonTrack ul:first-child li")
      .count(),
    10,
  );
  assert.equal(
    await page
      .locator(".ribbonTrack")
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  assert.equal(await page.locator("#reviews h2").innerText(), "Sample reviews");
  assert.equal(await page.locator(".storyList .storyRating small").count(), 8);
  // Reduced motion keeps autoplay off but leaves manual controls available.
  assert.equal(
    await page.locator(".projectHero").getAttribute("data-slide"),
    "1",
  );
  await btn("Next slide").click();
  await btn("Next slide").click();
  assert.equal(
    await page.locator(".projectHero").getAttribute("data-slide"),
    "3",
  );
  assert.doesNotMatch(
    await page.locator(".projectHero").innerText(),
    /Hyde Park|SV Botanica/,
  );
  assert.equal(await page.locator(".plotService").count(), 4);
  await btn("Next service").click();
  await page.waitForFunction(
    () => document.querySelector(".services").scrollLeft > 0,
  );
  await page.locator(".plotService").last().locator("button").click();
  assert.equal(await page.locator(".modal select").inputValue(), "Rent");
  await page.keyboard.press("Escape");
  await page.locator(".plotFilters button").nth(2).click();
  assert.equal(await page.locator("#featured article").count(), 2);
  await page.locator(".plotFilters button").first().click();
  assert.equal(await page.locator("#featured article").count(), 6);
  assert.equal(
    await page
      .locator("#projects .development .developer")
      .filter({ hasText: "Sold" })
      .count(),
    2,
  );
  await page.locator(".development").last().click();
  await page
    .getByText(/The drawing says/)
    .first()
    .waitFor();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.locator(".projectBanner a[download]").click(),
  ]);
  assert.equal(download.suggestedFilename(), "hyde-park.pdf");
  await page.locator(".question button").first().click();
  await page.locator(".question p").first().waitFor();
  assert.equal(await page.locator(".bookVisit").count(), 0);
  assert.match(await page.locator(".examplePlot").innerText(), /Plot 78 · 272/);
  await page.locator(".projectBanner button").click();
  await page.locator(".planEnquiry button").click();
  await page
    .locator(".modal")
    .getByText(/Hyde Park/)
    .waitFor();
  assert.equal(await page.locator(".modal select").count(), 0);
  await fill("Plot number (optional)", "77");
  await fill("Full name", "Sample visitor");
  await fill("Mobile number", "9000000000");
  await page.locator(".modal input[type=checkbox]").check();
  await btn("Submit enquiry").click();
  await page.locator(".success").waitFor();
  await page.keyboard.press("Escape");
  await goto("/projects/sv-botanica");
  assert.match(
    await page.locator(".examplePlot").innerText(),
    /Plot 182 · 228/,
  );
  await page.locator(".planPreview").click();
  await page.locator(".planViewer img").waitFor();
  await btn("Zoom in").click();
  assert.ok(
    await page
      .locator(".planViewer")
      .evaluate((el) => el.scrollHeight > el.clientHeight),
  );
  await page.keyboard.press("Escape");
  await goto("/");
  console.log(
    "Sold plots, services, plans, zoom, downloads, FAQ and plot-specific enquiry OK",
  );
  const category = (name) =>
    page.locator(".finder .tabs").getByRole("button", { name, exact: true });
  await category("Rent").click();
  await page
    .locator("#featured")
    .getByText("Oakwood Rental Residence")
    .waitFor();
  assert.equal(await page.locator("#featured article").count(), 1);
  await btn("Reset filters").click();
  await page.locator(".plotFilters").waitFor();
  await page.locator(".filter button").first().click();
  await btn("Shamirpet").click();
  await page
    .locator("#featured")
    .getByText("Green Meadows Residential Plot")
    .waitFor();
  assert.equal(await page.locator("#featured article").count(), 1);
  await btn("Search").click();
  await page.waitForURL(/location=Shamirpet/);
  await page.getByRole("heading", { name: "Buy Properties" }).waitFor();
  await page.locator("article").first().waitFor();
  assert.equal(await page.locator("article").count(), 1);
  assert.ok(page.url().includes("location=Shamirpet"));
  await page.locator("article .save:not(.on)").first().click();
  await page.reload();
  await page.locator("article .save.on").waitFor();
  await page.getByText("View details", { exact: true }).first().click();
  await page.locator(".gallery").waitFor();
  await shot("details");
  assert.equal(
    await page.locator(".propertyContact a").getAttribute("href"),
    "tel:+918247770682",
  );
  assert.match(
    await page.locator(".propertyContact button").innerText(),
    /99483 57558/,
  );
  await page.locator(".gallery>button").click();
  await page.locator(".gallery.large").waitFor();
  await page.keyboard.press("Escape");
  await page.getByText("Why this land?", { exact: true }).waitFor();
  await page.getByText("Future use", { exact: true }).waitFor();
  await btn("Enquire now").click();
  assert.equal(await page.locator(".modal select").count(), 0);
  await fill("Full name", "Plot customer");
  await fill("Mobile number", "9000000000");
  await page.locator(".modal input[type=checkbox]").check();
  await btn("Submit enquiry").click();
  await page.locator(".success").waitFor();
  await page.keyboard.press("Escape");
  await btn("Schedule Visit").click();
  await fill("Full name", "Example Buyer");
  await fill("Mobile number", "9000000000");
  await fill("Visit date and time (IST)", "2099-01-01T10:00");
  await page.locator(".modal input[type=checkbox]").check();
  await btn("Submit enquiry").click();
  await page.locator(".success").waitFor();
  console.log("Search, save, gallery and site visit OK");
  await goto("/properties");
  const checkResults = async (name, count) => {
    await category(name).click();
    await category(name).and(page.locator('[aria-pressed="true"]')).waitFor();
    assert.equal(await page.locator(".cards article").count(), count);
    assert.equal(
      await page.locator(".catalogueBar b").innerText(),
      count === 1 ? "1 property" : count + " properties",
    );
  };
  await checkResults("Buy", 4);
  await checkResults("Resale", 5);
  await checkResults("Rent", 1);
  await checkResults("Lands & Plots", 6);
  await checkResults("All", 10);
  const fields = page.locator(".filter > button");
  await fields.nth(1).click();
  await btn("Residential plot").click();
  assert.equal(await page.locator(".cards article").count(), 4);
  await fields.nth(2).click();
  await page.getByPlaceholder("No limit").pressSequentially("2000000");
  assert.equal(await page.getByPlaceholder("No limit").inputValue(), "2000000");
  await page.waitForURL(/max=2000000/);
  await page.getByText("Future City Investment Plot").waitFor();
  assert.equal(await page.locator(".cards article").count(), 1);
  await btn("Done").click();
  await fields.nth(3).click();
  await btn("No").click();
  await page.getByText("No matching properties").waitFor();
  await page.getByText("Reset filters").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await checkResults("Rent", 1);
  await checkResults("Resale", 5);
  await page.goBack();
  await page.waitForURL("**/rent");
  await page.getByText("Oakwood Rental Residence").waitFor();
  await page.setViewportSize({ width: 1440, height: 900 });
  console.log("Live property categories, filters and mobile history OK");
  await goto("/loan-assistance");
  await page.getByText("₹34,713").waitFor();
  await page.locator("input[type=number]").nth(3).fill("0");
  await page.getByText("₹16,667").waitFor();
  await shot("loan");
  await fill("Full name", "Example Buyer");
  await fill("Mobile number", "9000000000");
  await page.locator("select").first().selectOption("Seller");
  await fill("Message (optional)", "Funding to complete a sale");
  await page.locator("input[type=checkbox]").check();
  await btn("Submit enquiry").click();
  await page.locator(".success").waitFor();
  await goto("/sell");
  await page.locator("select").first().selectOption("Flat");
  await page.locator("select").first().selectOption("Residential plot");
  await fill("Location", "Medchal");
  await fill("Property area", "200");
  await fill("Expected price", "2500000");
  await btn("Continue").click();
  await fill("Facing", "North");
  await btn("Continue").click();
  await page
    .locator("input[type=file]")
    .setInputFiles(["public/0.webp", "public/6.webp"]);
  await page.locator('button[aria-label="Remove"]').last().waitFor();
  await page.locator('button[aria-label="Move left"]').last().click();
  await page.locator('button[aria-label="Remove"]').last().click();
  await btn("Continue").click();
  await fill("Full name", "Example Seller");
  await fill("Mobile number", "9000000000");
  await btn("Continue").click();
  for (const c of await page.locator("input[type=checkbox]").all())
    await c.check();
  await btn("Submit property").click();
  await page.locator(".success").waitFor();
  console.log("Loan calculator, loan enquiry, seller upload and review OK");
  await goto("/admin");
  await fill("Email", "demo@example.com");
  await fill("Password", readFileSync(dir + "/admin-password.txt", "utf8"));
  await btn("Sign in").click();
  await page.locator(".metrics").waitFor();
  await shot("dashboard");
  await btn("Loan enquiries").click();
  await page.locator(".record").filter({ hasText: "Seller" }).waitFor();
  await btn("Leads").click();
  await page
    .locator(".kanban button")
    .filter({ hasText: "Hyde Park" })
    .filter({ hasText: "Plot 77" })
    .waitFor();
  await page
    .locator(".kanban button")
    .filter({ hasText: "Plot customer" })
    .filter({ hasText: "Green Meadows" })
    .waitFor();
  await btn("Site visits").click();
  await page.locator(".record").filter({ hasText: "Shamirpet" }).waitFor();
  await btn("Review queue").click();
  await btn("Open").click();
  await btn("Prepare listing").click();
  await fill("Property title *", "Sample land");
  await page.locator(".modal select").last().waitFor();
  await btn("Save changes").click();
  await page.getByText(/Draft created/).waitFor();
  await btn("Properties").click();
  await page
    .locator(".record")
    .filter({ hasText: "Sample land" })
    .getByText("Open")
    .click();
  await page.locator(".modal select").nth(3).selectOption("Available");
  await page.getByLabel("Published", { exact: true }).check();
  await btn("Save changes").click();
  await page.locator(".modal").waitFor({ state: "detached" });
  await btn("Leads").click();
  await page
    .locator(".kanban button")
    .filter({ hasText: "Schedule Visit" })
    .first()
    .click();
  await page
    .locator(".modal select")
    .first()
    .selectOption("Site Visit Scheduled");
  await btn("Save changes").click();
  await page.locator(".modal").waitFor({ state: "detached" });
  await btn("Transactions").click();
  await btn("Add record").click();
  await fill("Current owner *", "Sample owner");
  await fill("Interested buyer *", "Sample buyer");
  await fill("Agreed sale value (₹) *", "5000000");
  await fill("Booking advance (₹) *", "200000");
  await fill("Seller commission (₹)", "50000");
  await fill("Buyer commission (₹)", "50000");
  await btn("Save changes").click();
  await page
    .locator(".record")
    .filter({ hasText: "Balance ₹48,00,000" })
    .waitFor();
  await btn("Payments").click();
  await btn("Add record").click();
  const payment = page.locator(".modal select");
  await payment.nth(0).selectOption({ index: 1 });
  await fill("Payment (₹) *", "20000");
  await fill("Date *", "2026-01-02");
  await payment.nth(1).selectOption("UPI");
  await fill("Payer *", "Sample owner");
  await fill("Recipient *", "Sample agent");
  await payment.nth(2).selectOption("Commission");
  await fill("Reference *", "EXAMPLE");
  await payment.nth(3).selectOption("Received");
  await btn("Save changes").click();
  await page.locator(".modal").waitFor({ state: "detached" });
  await btn("Overview").click();
  await page.locator(".metrics").getByText("₹80,000").waitFor();
  await page.locator(".metrics").getByText("₹20,000").waitFor();
  console.log("Ledger, payment and commission dashboard OK");
  await btn("Completed deals").click();
  await btn("Add record").click();
  await page
    .getByLabel("Layout for a past plot sale")
    .selectOption("SV Botanica");
  await fill("Sold plot number *", "42");
  await page.getByLabel("Published", { exact: true }).check();
  await btn("Save changes").click();
  await page.locator(".modal").waitFor({ state: "detached" });
  await btn("Sign out").click();
  await page.locator(".signin").waitFor();
  await goto("/projects/sv-botanica");
  await page.locator(".soldPlots").getByText("Sold · Plot 42").waitFor();
  assert.equal(await page.locator(".examplePlot").count(), 0);
  await goto("/properties");
  await page.getByText("Sample land").first().waitFor();
  assert.equal(await page.getByText("Example Seller").count(), 0);
  console.log("Admin authentication, publication and lead status OK");
  await page.locator("article .save:not(.on)").first().click();
  await goto("/saved");
  await page.locator(".compare").waitFor();
  await page.locator("table").waitFor();
  await goto("/properties?view=map");
  await page.locator(".pin").first().waitFor();
  await category("Rent").click();
  await page.waitForURL("**/rent?view=map");
  await page.waitForFunction(
    () => document.querySelectorAll(".pin").length === 1,
  );
  await page.locator(".pin").first().click({ force: true });
  await goto("/about");
  await page.locator(".portrait img").waitFor();
  await shot("founder");
  await goto("/completed-deals");
  await page.locator("select").last().selectOption("2024");
  assert.equal(await page.locator(".cards .photo").count(), 3);
  console.log("Comparison, map markers, founder and sold portfolio filters OK");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    "/",
    "/projects",
    "/projects/sv-botanica",
    "/projects/hyde-park",
    "/saved",
    "/resale",
    "/rent",
    "/lands",
    "/sell",
    "/loan-assistance",
    "/about",
    "/completed-deals",
    "/contact",
    "/terms",
    "/privacy",
  ]) {
    await goto(path);
    await page.waitForTimeout(300);
    assert.ok(
      await page
        .locator("body")
        .evaluate((b) => b.scrollWidth <= innerWidth + 1),
      "Overflow " + path,
    );
    if (path === "/") {
      await shot("mobile");
      const rail = page.locator(".services");
      assert.ok(
        await rail.evaluate(
          (el) =>
            el.firstElementChild.clientWidth > el.clientWidth * 0.75 &&
            el.scrollWidth > el.clientWidth,
        ),
      );
      assert.ok(await page.locator(".socialLinks").isHidden());
      assert.ok(await page.locator(".homeActions .instagramLink").isVisible());
      assert.ok(await page.locator(".homeActions .whatsappGlyph").isVisible());
      for (const slide of [1, 2, 3]) {
        await btn("Slide " + slide).click();
        const background = page.locator(".projectScene img.show");
        assert.ok(await background.isVisible(), "Missing mobile intro photo");
        assert.equal(
          await background.getAttribute("src"),
          await page.locator(".layoutPeek img").getAttribute("src"),
        );
        const readable = await page.locator(".projectHero").evaluate((hero) => {
          const intro = hero.querySelector(".heroBody");
          const preview = hero.querySelector(".layoutPeek");
          return (
            [...intro.querySelectorAll("h1, p, .eyebrow")].every(
              (el) => getComputedStyle(el).opacity === "1",
            ) &&
            intro.getBoundingClientRect().bottom <=
              preview.getBoundingClientRect().top &&
            !hero.querySelector(".printStage")
          );
        });
        assert.ok(readable, "Mobile introduction obscured on slide " + slide);
      }
      assert.equal(
        await page
          .locator(".homeActions")
          .evaluate((el) => getComputedStyle(el).position),
        "static",
      );
      await btn("Slide 1").click();
      await btn("English / తెలుగు").click();
      await page
        .getByText("సేవలు", { exact: true })
        .first()
        .waitFor({ state: "attached" });
      await shot("telugu");
      await btn("English / తెలుగు").click();
    }
  }
  assert.deepEqual(errors, []);
  console.log("Mobile routes and language OK");
} catch (e) {
  await shot("failure");
  console.error(errors, e);
  throw e;
} finally {
  await b.close();
  server.httpServer.closeAllConnections();
  server.httpServer.close();
}
process.exit(0);
