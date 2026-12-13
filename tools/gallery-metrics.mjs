import { chromium } from "playwright-core"

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4000"
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
})
try {
  for (const width of [1366, 390]) {
    const samples = []
    for (let run = 0; run < 3; run++) {
      const page = await browser.newPage({
        viewport: { width, height: 840 },
        isMobile: width === 390,
        hasTouch: width === 390,
      })
      const session = await page.context().newCDPSession(page)
      await session.send("Network.enable")
      await session.send("Network.setCacheDisabled", { cacheDisabled: true })
      let bytes = 0
      session.on(
        "Network.loadingFinished",
        (e) => (bytes += e.encodedDataLength)
      )
      const res = await page.goto(base + "/standalone/react", {
        waitUntil: "domcontentloaded",
      })
      if (!res.ok()) throw Error("Gallery failed " + res.status())
      const search = page.getByRole("searchbox", { name: "Filter components" })
      await search.waitFor()
      // Whitespace updates the URL without filtering any cards out.
      await search.fill(" ")
      await page.waitForFunction(
        () => new URLSearchParams(location.search).get("q") === " "
      )
      const ready = await page.evaluate(() => performance.now())
      await page.waitForTimeout(2500)
      const frames = page
        .frames()
        .filter((f) => f.url().endsWith(".html")).length
      await session.send("HeapProfiler.collectGarbage")
      const heap = await session.send("Runtime.getHeapUsage")
      const transfer = bytes
      await search.fill("combobox")
      await page.waitForFunction(
        () =>
          document.querySelectorAll('[data-slot="standalone-preview"]')
            .length === 1
      )
      samples.push({
        bytes: transfer,
        frames,
        heap: heap.usedSize,
        ready: Math.round(ready),
      })
      await page.close()
    }
    console.log(width, samples)
  }
} finally {
  await browser.close()
}
