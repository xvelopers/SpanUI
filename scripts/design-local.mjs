import { get } from "node:https"
import { lookup } from "node:dns/promises"
import { Readable } from "node:stream"
import ipaddr from "ipaddr.js"
import { designApi } from "./design-api.mjs"

// Local Node servers must pin the checked address for the connection.
// The deployed Worker uses Cloudflare's public Internet fetch instead.
export function isPublic(address) {
  return ipaddr.process(address).range() === "unicast"
}
export async function localFetch(url, { signal, headers }) {
  const addresses = await lookup(url.hostname, { all: true, family: 4 })
  if (!addresses.length || !addresses.every((a) => isPublic(a.address)))
    throw Error()
  return new Promise((resolve, reject) => {
    get(
      url,
      {
        signal,
        headers,
        agent: false,
        family: 4,
        lookup: (_host, _options, done) => done(null, addresses[0].address, 4),
      },
      (res) => {
        if ([204, 205, 304].includes(res.statusCode)) {
          res.resume()
          return reject(Error())
        }
        resolve(
          new Response(Readable.toWeb(res), {
            status: res.statusCode,
            headers: res.headers,
          })
        )
      }
    ).on("error", reject)
  })
}

export async function localDesign(req, res) {
  try {
    const body = req.method === "POST" ? Readable.toWeb(req) : undefined
    const request = new Request("http://localhost/api/extract-theme", {
      method: req.method,
      headers: req.headers,
      body,
      duplex: "half",
    })
    const response = await designApi(request, localFetch)
    res.writeHead(response.status, Object.fromEntries(response.headers))
    res.end(await response.text())
  } catch {
    res.writeHead(400)
    res.end()
  }
}
