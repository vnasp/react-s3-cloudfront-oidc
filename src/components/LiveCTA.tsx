import { ExternalLink } from 'lucide-react'

function LiveCTA() {
  const liveUrl = import.meta.env.VITE_LIVE_URL

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <div className="rounded-2xl border border-brand/30 bg-brand/10 p-8 text-center sm:p-12">
        <h2 className="text-3xl font-semibold tracking-tight text-fg">
          Ver el sitio en vivo
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-fg">
          Esta misma página servida desde CloudFront. Abre el enlace y comprueba el HTTPS,
          la caché en edge y el routing del SPA recargando una ruta directa.
        </p>

        {liveUrl ? (
          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
          >
            Abrir la demo
            <ExternalLink className="size-4" />
          </a>
        ) : (
          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-dashed border-line px-6 py-3 text-sm text-muted">
            URL pendiente — configura <code>VITE_LIVE_URL</code> tras el deploy
          </p>
        )}
      </div>
    </section>
  )
}

export default LiveCTA
