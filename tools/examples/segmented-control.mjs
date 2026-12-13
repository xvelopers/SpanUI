import { row } from "./shared.mjs"

const range = (
  size
) => `<SegmentedControl aria-label="Time range (${size})" size="${size}">
  <label><input type="radio" name="range-${size}" value="day" />Day</label>
  <label><input type="radio" name="range-${size}" value="week" defaultChecked />Week</label>
  <label><input type="radio" name="range-${size}" value="month" />Month</label>
</SegmentedControl>`

export default {
  "segmented-control": {
    controlled: {
      client: true,
      reactSetup: 'const [billing, setBilling] = React.useState("monthly")',
      vueSetup: 'import { ref } from "vue"\nconst billing = ref("monthly")',
      body: `<SegmentedControl aria-label="Billing period">
        <label><input type="radio" name="billing" value="monthly" checked={billing === "monthly"} onChange={() => setBilling("monthly")} />Monthly</label>
        <label><input type="radio" name="billing" value="annual" checked={billing === "annual"} onChange={() => setBilling("annual")} />Annual</label>
      </SegmentedControl>
      <output>{billing === "monthly" ? "$12 per month" : "$120 per year"}</output>`,
      vue: `<SegmentedControl aria-label="Billing period">
        <label><input type="radio" name="billing" value="monthly" v-model="billing" />Monthly</label>
        <label><input type="radio" name="billing" value="annual" v-model="billing" />Annual</label>
      </SegmentedControl>
      <output>{{ billing === "monthly" ? "$12 per month" : "$120 per year" }}</output>`,
    },
    multiple: `<SegmentedControl aria-label="Formatting">
      <label><Checkbox name="format" value="bold" aria-label="Bold" defaultChecked /><BoldIcon /></label>
      <label><Checkbox name="format" value="italic" aria-label="Italic" /><ItalicIcon /></label>
      <label><Checkbox name="format" value="underline" aria-label="Underline" /><UnderlineIcon /></label>
    </SegmentedControl>`,
    icons: `<SegmentedControl aria-label="View" size="sm">
      <label><input type="radio" name="view" value="grid" defaultChecked /><LayoutGridIcon />Grid</label>
      <label><input type="radio" name="view" value="list" /><ListIcon />List</label>
      <label><input type="radio" name="view" value="calendar" /><CalendarIcon />Calendar</label>
    </SegmentedControl>`,
    sizes: ["sm", "md", "lg"].map(range).join(""),
    "full-width": `<div style="width:min(100%,24rem)">
      <SegmentedControl aria-label="Visibility" fullWidth>
        <label><input type="radio" name="access" value="private" defaultChecked />Private</label>
        <label><input type="radio" name="access" value="team" />Team</label>
        <label><input type="radio" name="access" value="public" />Public</label>
      </SegmentedControl>
    </div>`,
    disabled: `<SegmentedControl aria-label="Video quality">
      <label><input type="radio" name="quality" value="auto" defaultChecked />Auto</label>
      <label><input type="radio" name="quality" value="4k" disabled />4K</label>
      <label><input type="radio" name="quality" value="hd" />HD</label>
    </SegmentedControl>`,
    form: {
      body: `<form style="display:grid;justify-items:center;gap:14px">
        <SegmentedControl aria-label="Delivery">
          <label><input type="radio" name="delivery" value="Standard" required />Standard</label>
          <label><input type="radio" name="delivery" value="Express" required />Express</label>
        </SegmentedControl>
        ${row('<Button type="submit">Save</Button>', '<Button type="reset" variant="outline">Reset</Button>')}
        <output aria-live="polite"></output>
      </form>`,
      logic: `const form = root.querySelector("form")!
      const output = form.querySelector("output")!
      form.addEventListener("submit", event => {
        event.preventDefault()
        output.value = "Saved " + new FormData(form).get("delivery") + " delivery"
      }, { signal })
      form.addEventListener("reset", () => {output.value = ""}, {signal})`,
    },
    navigation: {
      body: `<SegmentedControl as="nav" aria-label="Framework">
        <a href="#react" aria-current="page">React</a>
        <a href="#vue">Vue</a>
      </SegmentedControl>`,
      logic: `const links = root.querySelectorAll("a")
      function sync() {
        const current = location.hash === "#vue" ? "#vue" : "#react"
        for (const link of links) {
          if (link.hash === current) link.setAttribute("aria-current", "page")
          else link.removeAttribute("aria-current")
        }
      }
      window.addEventListener("hashchange", sync, {signal})
      sync()`,
    },
    rtl: `<SegmentedControl dir="rtl" lang="ar" aria-label="المدة">
      <label><input type="radio" name="range" value="day" />يوم</label>
      <label><input type="radio" name="range" value="week" defaultChecked />أسبوع</label>
      <label><input type="radio" name="range" value="month" />شهر</label>
    </SegmentedControl>`,
  },
}
