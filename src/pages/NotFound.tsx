import { Link, useLocation } from "react-router-dom";

function NotFound() {
  const { pathname } = useLocation();

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-medium text-brand-soft">Error 404</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-fg">
        Ruta no encontrada
      </h1>
      <p className="mt-4 text-lg text-muted">
        No existe ninguna ruta para <code>{pathname}</code>.
      </p>
      <p className="mt-4 max-w-lg text-muted">
        Estás viendo este 404 a propósito: CloudFront responde los errores
        403/404 con <code>index.html</code> (código 200), así React Router toma
        el control y renderiza esta página. Sin ese fallback, recargar una ruta
        directa devolvería el error crudo de S3 en lugar de la app. <br />{" "}
        <br /> La configuración está en el{" "}
        <Link
          to="/guide"
          className="text-brand-soft underline-offset-4 hover:underline"
        >
          paso 2 de la guía
        </Link>
        .
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
      >
        Volver al inicio
      </Link>
    </section>
  );
}

export default NotFound;
