import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parse } from "@vue/compiler-sfc";
import { compile } from "svelte/compiler";
import { build } from "vite";
import { chromium } from "playwright-core";
import { initial, themeCSS } from "../src/lib/create-theme.ts";

const read = (name) =>
  readFile(new URL("../public/standalone/" + name, import.meta.url), "utf8");

// Use Vite's normal production CSS pipeline, without the docs' page reset,
// color-scheme declarations, font imports or template-specific config.
async function bundle(css) {
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: "error",
    build: { write: false, rolldownOptions: { input: "fixture.css" } },
    plugins: [
      {
        name: "theme-fixture",
        resolveId(id) {
          if (id === "fixture.css") return id;
        },
        load(id) {
          if (id === "fixture.css") return css;
        },
      },
    ],
  });
  return result.output.find((item) => item.fileName.endsWith(".css")).source;
}
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
});
try {
  for (const fw of ["react", "vue", "svelte"]) {
    for (const mode of fw === "svelte" ? [""] : ["", "-modular"]) {
      const styles = [];
      for (const id of fw === "svelte"
        ? ["button", "card"]
        : [
            "button",
            "card",
            "app-shell",
            "sidebar",
            "sidebar-menu",
            "sidebar-menu-button",
          ]) {
        const source = await read(fw + "-" + id + mode + ".txt");
        assert.doesNotMatch(source, /@font-face|base64,|:where\(body/);
        if (fw === "react")
          styles.push(
            source.match(
              /const css = (?:\/\* CSS \*\/\s*)?\x60([^\x60]*)\x60/,
            )[1],
          );
        if (fw === "vue")
          styles.push(...parse(source).descriptor.styles.map((s) => s.content));
        if (fw === "svelte")
          styles.push(
            compile(source, { filename: id + ".svelte", css: "external" }).css
              .code,
          );
      }
      const standalone = new Map();
      for (const app of [false, true]) {
        const theme = app ? themeCSS(initial) : "";
        const css =
          fw === "react"
            ? theme + styles.join("\n")
            : await bundle(theme + styles.join("\n"));
        for (const scheme of ["light", "dark"]) {
          const page = await browser.newPage({ colorScheme: scheme });
          await page.setContent(
            "<!doctype html>" +
              (app ? "" : '<meta name="color-scheme" content="light dark">') +
              "<style>" +
              css +
              `</style><div id="app"><div class="pl-shell">
              <aside class="ui-sidebar"><nav class="pl-sidebar-menu">
                <a class="pl-sidebar-menu-button" data-nav aria-current="page"><svg stroke="currentColor"></svg>Home</a>
                <a class="pl-sidebar-menu-button" data-nav><svg stroke="currentColor"></svg>Projects</a>
              </nav></aside>
              <article class="ui-card"><header><p>Details</p></header>
                <button class="ui-button" data-variant="default" data-size="default">Save</button>
              </article>
            </div></div>`,
          );

          const { margin, card, menu } = await page.evaluate(() => {
            const style = (el) => getComputedStyle(document.querySelector(el));
            return {
              margin: style("body").margin,
              card: {
                padding: style("article").paddingTop,
                radius: style("article").borderTopLeftRadius,
                shadow: style("article").boxShadow,
                text: style("article").color,
                muted: style("p").color,
                height: style("button").height,
                primary: style("button").backgroundColor,
                ink: style("button").color,
              },
              menu: {
                text: style("a").color,
                icon: style("svg").stroke,
                inactive: style("a:last-child").color,
                inactiveIcon: style("a:last-child svg").stroke,
                iconGap: style("a").gap,
                rowGap: style("nav").rowGap,
                height: style("a").height,
                background: style("aside").backgroundColor,
                active: style("a").backgroundColor,
              },
            };
          });
          const label = fw + mode + " " + scheme + " app=" + app;
          if (fw !== "svelte") {
            const active = page.locator("a[aria-current]");
            const other = page.locator("nav a:last-child");
            const colors = (row) =>
              row.evaluate((el) => {
                const style = getComputedStyle(el);
                return [style.backgroundColor, style.color];
              });
            const idle = await colors(other);
            await other.hover();
            const hover = await colors(other);
            assert.notEqual(hover[0], idle[0], label);
            assert.notEqual(hover[0], menu.active, label);
            assert.equal(hover[1], menu.inactive, label);
            await active.hover();
            assert.deepEqual(
              await colors(active),
              [menu.active, menu.text],
              label,
            );
            await page.addStyleTag({
              content:
                ".ui-sidebar { --sidebar-accent: teal; --sidebar-accent-foreground: white; }",
            });
            const branded = await colors(active);
            assert.deepEqual(
              branded,
              ["rgb(0, 128, 128)", "rgb(255, 255, 255)"],
              label,
            );
            await other.hover();
            assert.deepEqual(await colors(other), hover, label);
            assert.deepEqual(await colors(active), branded, label);
          }
          await page.close();
          const dark = scheme === "dark";
          const foreground = dark ? "rgb(250, 250, 250)" : "rgb(10, 10, 10)";
          const activeInk = dark ? "rgb(250, 250, 250)" : "rgb(23, 23, 23)";
          assert.equal(margin, app ? "0px" : "8px", label);
          assert.equal(card.padding, "16px", label);
          assert.equal(card.radius, "14px", label);
          assert.match(card.shadow, /0px 0px 0px 1px$/, label);
          assert.equal(card.text, foreground, label);
          assert.equal(
            card.muted,
            dark ? "rgb(161, 161, 161)" : "rgb(115, 115, 115)",
            label,
          );
          assert.equal(card.height, "32px", label);
          assert.equal(
            card.primary,
            dark ? "rgb(229, 229, 229)" : "rgb(23, 23, 23)",
            label,
          );
          assert.equal(
            card.ink,
            dark ? "rgb(23, 23, 23)" : "rgb(250, 250, 250)",
            label,
          );
          const result = { card };
          if (fw !== "svelte") {
            assert.equal(menu.text, activeInk, label);
            assert.equal(menu.icon, activeInk, label);
            assert.equal(menu.inactive, foreground, label);
            assert.equal(menu.inactiveIcon, foreground, label);
            assert.equal(menu.iconGap, "8px", label);
            assert.equal(menu.rowGap, "0px", label);
            assert.equal(menu.height, "32px", label);
            assert.equal(
              menu.background,
              dark ? "rgb(23, 23, 23)" : "rgb(250, 250, 250)",
              label,
            );
            assert.equal(
              menu.active,
              dark ? "rgb(38, 38, 38)" : "rgb(245, 245, 245)",
              label,
            );
            result.menu = menu;
          }
          if (app) assert.deepEqual(result, standalone.get(scheme), label);
          else standalone.set(scheme, result);
        }
      }

      console.log("PASS", fw + mode, "component-only and app theme defaults");
    }
  }
} finally {
  await browser.close();
}
