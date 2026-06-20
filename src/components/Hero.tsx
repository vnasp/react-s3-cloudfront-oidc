import { ArrowDown } from "lucide-react";

function Hero() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-6 pt-20 pb-16 text-center sm:pt-28">
      <span className="mb-6 rounded-full border border-brand-soft/20 bg-brand-soft/10 px-4 py-1.5 text-sm font-medium text-brand-soft">
        Vite + React + TypeScript
      </span>

      <h1 className="text-balance text-4xl font-semibold tracking-tight text-fg sm:text-6xl">
        Despliegue de un SPA estático en{" "}
        <span className="text-brand-soft">Amazon Web Services</span>
      </h1>

      <p className="mt-6 max-w-2xl text-pretty text-lg text-muted">
        Demostración de un pipeline de despliegue automatizado de punta a punta:
        cada push construye el SPA y lo publica en un bucket S3 privado servido
        por CloudFront (OAC), invalidando la caché y autenticando con OIDC, sin
        claves de acceso de larga duración.
      </p>

      <a
        href="#servicios"
        className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-fg"
      >
        Ver cómo funciona
        <ArrowDown className="size-4 animate-bounce" />
      </a>
    </section>
  );
}

export default Hero;
