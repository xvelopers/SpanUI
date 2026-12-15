import { DurableObject } from "cloudflare:workers"
import { extendSchedule } from "../src/lib/blog-indexing.ts"
export { default } from "./cloudflare.mjs"

// One persistent queue for the production site, shared across Cloudflare regions.
export class BlogSchedule extends DurableObject {
  getSchedule() {
    const storage = this.ctx.storage.kv
    const saved = storage.get("articles") ?? {}
    const schedule = extendSchedule(saved, Date.now())
    if (Object.keys(schedule).length !== Object.keys(saved).length) {
      storage.put("articles", schedule)
    }
    return schedule
  }
}
