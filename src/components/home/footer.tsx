const directoryBadges = [
  {
    name: "Twelve Tools",
    href: "https://twelve.tools",
    src: "https://twelve.tools/badge1-light.svg",
    width: 200,
    height: 54,
  },
  {
    name: "Findly.tools",
    href: "https://findly.tools/spanui?utm_source=spanui&utm_medium=badge",
    src: "https://findly.tools/badges/findly-tools-badge-light.svg",
    width: 175,
    height: 55,
  },
  {
    name: "DailyPings",
    href: "https://dailypings.com/p/spanui",
    src: "https://dailypings.com/badge.svg",
    width: 179,
    height: 32,
  },
  {
    name: "Uno Directory",
    href: "https://uno.directory",
    src: "https://uno.directory/uno-directory.svg",
    width: 120,
    height: 30,
  },
  {
    name: "SaaSBison",
    href: "https://saasbison.com",
    src: "https://saasbison.com/badge.png",
    width: 200,
    height: 54,
  },
  {
    name: "Approved Tools",
    href: "https://approved.tools/spanui.com/?ref=badge",
    src: "https://approved.tools/badge/spanui.com.svg",
    width: 200,
    height: 54,
  },
  {
    name: "DodoDirectory",
    href: "https://dododirectory.com",
    src: "https://dododirectory.com/badge-light.png",
    width: 200,
    height: 54,
  },
  {
    name: "SumoDir",
    href: "https://sumodir.com",
    src: "https://sumodir.com/badge.png",
    width: 200,
    height: 54,
  },
  {
    name: "DevPages",
    href: "https://devpages.io",
    src: "https://devpages.io/badges/listed-on-devpages-dark.svg",
    width: 200,
    height: 54,
  },
]

export function HomeFooter({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="home-footer">
      Built by <a href="https://github.com/xvelopers">Xvelopers</a>. The source
      code is available on{" "}
      <a href="https://github.com/xvelopers/SpanUI">GitHub</a>.
      {children}
      <section className="home-featured-on" aria-labelledby="home-featured-on">
        <h2 id="home-featured-on">Featured on</h2>
        <ul>
          {directoryBadges.map(({ name, href, src, width, height }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer">
                <img
                  src={src}
                  alt={`Featured on ${name}`}
                  width={width}
                  height={height}
                  loading="lazy"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </footer>
  )
}
