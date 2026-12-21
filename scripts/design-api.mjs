import { analyze, sources } from "./design-extract.mjs"

class InputError extends Error {}

export function publicUrl(input, base) {
  let url
  try {
    if (typeof input !== "string" || !input.trim() || input.length > 1500)
      throw Error()
    const value = input.trim()
    url = new URL(
      !base && !/^[\w+.-]+:/.test(value) ? "https://" + value : value,
      base
    )
    // Normalize pasted HTTP links before any request. Never make a plaintext fetch.
    if (!base && url.protocol === "http:") url.protocol = "https:"
    const host = url.hostname
    if (
      url.protocol !== "https:" ||
      url.port ||
      url.username ||
      url.password ||
      !/^(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}$/i.test(host) ||
      /\.(local|localhost|internal|test|invalid|lan|home|arpa|onion|example)$/.test(
        host
      )
    )
      throw Error()
    url.hash = ""
    return url
  } catch {
    throw new InputError("Enter a public HTTPS website, such as stripe.com.")
  }
}

async function read(body, max) {
  if (!body) throw Error()
  const reader = body.getReader(),
    decoder = new TextDecoder()
  let text = "",
    size = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) return text + decoder.decode()
    size += value.length
    if (size > max) {
      await reader.cancel()
      throw new InputError("This page is too large. Try a smaller page.")
    }
    text += decoder.decode(value, { stream: true })
  }
}

async function load(url, css, send, signal) {
  for (let n = 0; n < 4; n++) {
    const response = await send(url, {
      signal,
      redirect: "manual",
      headers: { Accept: css ? "text/css" : "text/html" },
    })
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel()
      url = publicUrl(response.headers.get("location"), url)
      continue
    }
    const type = response.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase()
    if (!response.ok || !(css ? type === "text/css" : type === "text/html")) {
      await response.body?.cancel()
      throw Error()
    }
    return { url, text: await read(response.body, css ? 1150000 : 1600000) }
  }
  throw Error()
}

export async function extract(input, send) {
  const signal = AbortSignal.timeout(11000)
  const { url, text } = await load(publicUrl(input), false, send, signal)
  const { styles, sheets, total, page } = sources(text)
  const linked = []
  let bytes = 0
  for (
    let i = 0;
    i < sheets.length && !signal.aborted && bytes < 2600000;
    i += 4
  ) {
    const batch = await Promise.allSettled(
      sheets
        .slice(i, i + 4)
        .map(
          async (href) =>
            (await load(publicUrl(href, url), true, send, signal)).text
        )
    )
    for (const entry of batch) {
      if (entry.status !== "fulfilled" || bytes + entry.value.length > 3200000)
        continue
      bytes += entry.value.length
      linked.push(entry.value)
    }
  }
  const result = analyze(url.hostname, [styles, ...linked], page)
  if (!result)
    throw new InputError(
      "No usable colors found in the HTML or CSS. Try a different page or choose a study below."
    )
  return {
    ...result,
    coverage: { total, read: linked.length },
    partial: linked.length < total,
  }
}

export async function designApi(request, send = fetch, limit) {
  const reply = (value, status = 200) =>
    Response.json(value, {
      status,
      headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    })
  const fail = (error, status) => reply({ error }, status)
  if (request.method !== "POST") return fail("Use POST.", 405)
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    request.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return fail("Send a JSON request from this site.", 400)
  if (
    limit &&
    !(
      await limit.limit({
        key: request.headers.get("cf-connecting-ip") ?? "unknown",
      })
    ).success
  )
    return fail("Too many requests. Try again in a minute.", 429)
  let input
  try {
    input = JSON.parse(await read(request.body, 2048))?.url
  } catch {
    return fail("Enter a shorter website address.", 400)
  }
  try {
    return reply(await extract(input, send))
  } catch (err) {
    if (err instanceof InputError) return fail(err.message, 422)
    return fail(
      "Couldn’t read this website. Check the URL or try a different public page.",
      502
    )
  }
}
