import { Link, NavLink, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Guide from "./pages/Guide";
import NotFound from "./pages/NotFound";
import ThemeToggle from "./components/ThemeToggle";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm transition-colors hover:text-fg ${
    isActive ? "text-fg" : "text-muted"
  }`;

function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-canvas/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-mono text-sm font-semibold text-fg">
            react-s3-cloudfront-oidc
          </Link>
          <nav className="flex items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>
              Inicio
            </NavLink>
            <NavLink to="/guide" className={navLinkClass}>
              Guía
            </NavLink>
            <NavLink to="/no-existe" className={navLinkClass}>
              Demo 404
            </NavLink>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="border-t border-line px-6 py-8 text-center text-sm text-muted">
        Despliegue automatizado a AWS S3 + CloudFront (OAC) con OIDC ·{" "}
        {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export default App;
