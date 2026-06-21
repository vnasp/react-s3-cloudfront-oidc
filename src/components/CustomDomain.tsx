import { Globe } from "lucide-react";

function CustomDomain() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <div className="rounded-2xl border border-brand/30 bg-brand/10 p-8 sm:p-12">
        <div className="flex items-center gap-3">
          <Globe className="size-6 shrink-0 text-brand" />
          <h2 className="text-3xl font-semibold tracking-tight text-fg">
            Esta página ya corre en CloudFront
          </h2>
        </div>
        <p className="mt-4 text-fg">
          Lo que estás viendo es el sitio servido por CloudFront sobre el dominio
          por defecto <code>xxxxx.cloudfront.net</code>: HTTPS, caché en edge y
          fallback del SPA incluidos.
        </p>
        <p className="mt-3 text-muted">
          Si quieres un dominio propio (un <code>.cl</code> u otro), puedes
          comprarlo y apuntarlo a la misma distribución desde la consola de AWS:
          registra el dominio en Route 53 (o delega los DNS desde tu
          registrador), emite un certificado gratuito en ACM y agrégalo como
          Alternate domain name (CNAME) de la distribución de CloudFront.
        </p>
      </div>
    </section>
  );
}

export default CustomDomain;
