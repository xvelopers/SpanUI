export function HomeFooter({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="home-footer">
      Built by <a href="https://github.com/xvelopers">Xvelopers</a>. The source
      code is available on{" "}
      <a href="https://github.com/xvelopers/SpanUI">GitHub</a>.
      {children}
    </footer>
  )
}
