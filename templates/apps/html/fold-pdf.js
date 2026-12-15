const { workspace } = SpanUI
const root = document.querySelector("#shell")
const find = (selector) => root.querySelector(selector)
const back = find('[data-action="back"]')
const heading = find(".strip strong")
for (const button of root.querySelectorAll("[data-action]")) {
  button.onclick = workspace[button.dataset.action]
}
root.ondragover = (event) => event.preventDefault()
root.ondrop = workspace.drop
find("#picker").onchange = find("#folder").onchange = workspace.picked

workspace.connect(root, (page) => {
  root.dataset.theme = page.theme
  for (const [name, value] of Object.entries(page.colors))
    root.style.setProperty(name, value)
  const settings = page.route === "settings"
  find(".surface").inert = page.overlay
  find(".strip").hidden = page.editing
  back.hidden = heading.hidden = !page.heading
  back.ariaLabel = settings ? "Back from settings" : "Back to start"
  heading.textContent = page.heading
  find('[data-action="open"]').hidden = !!page.heading
  find(".resume").hidden = !page.resume
  find(".scrim").hidden = !page.overlay
  const name = settings
    ? "settings"
    : page.route === "new"
      ? "new"
      : page.tool
        ? "tool"
        : page.document
          ? "document"
          : "welcome"
  find("#screen").setAttribute("name", name)
  find("#discover").setAttribute("name", page.discover ? "discover" : "")
  find("#dialog").setAttribute("name", page.dialog)
})
