const { studio } = SpanUI
const root = document.querySelector("#shell")
const screens = {
  Dashboard: "dashboard",
  Projects: "projects",
  Teams: "teams",
  Search: "search",
  Calendar: "calendar",
  "Studio guide": "guide",
}
const header = root.querySelector(".pl-page-header")
const main = root.querySelector("main")
const buttons = header.querySelectorAll("[data-action]")
for (const button of buttons) button.onclick = studio[button.dataset.action]

studio.connect(root, (page) => {
  header.querySelector("#trail").hidden = !page.detail
  const title = header.querySelector("h1")
  title.hidden = page.detail
  title.textContent = page.title
  for (const button of buttons) button.hidden = page.title !== "Dashboard"
  header.querySelector(".inbox .ui-badge").textContent = page.tasks
  main.dataset.flush = String(page.split)
  main.classList.toggle("project-view", page.detail)
  const name = page.detail ? "detail" : (screens[page.title] ?? "records")
  main.querySelector("#screen").setAttribute("name", name)
})
