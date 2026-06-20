import { Link } from "react-router-dom";
import { Check, ChevronRight, Lightbulb } from "lucide-react";
import FlowDiagram from "../components/FlowDiagram";

type StepItem = string | { summary: string; items: string[] };

type GuideStep = {
  title: string;
  intro: string;
  items: StepItem[];
  code?: string;
  tip?: string;
};

const guideSteps: GuideStep[] = [
  {
    title: "1 · Crear el bucket S3 privado",
    intro:
      "El bucket solo almacena los archivos del build. No se expone públicamente: el acceso lo dará CloudFront.",
    items: [
      "Crea un bucket (p. ej. mi-landing-spa) en tu región preferida.",
      'Mantén activo "Block all public access" — el sitio NO usa static website hosting.',
      "Deja el bucket vacío; el workflow subirá el contenido de dist/.",
    ],
  },
  {
    title: "2 · Distribución CloudFront con OAC",
    intro:
      "CloudFront sirve el contenido por HTTPS y cachea en edge. El Origin Access Control le permite leer el bucket privado.",
    items: [
      "Crea una distribución con el bucket S3 como origen (origen tipo S3, no website).",
      "Crea un Origin Access Control (OAC) y asócialo al origen.",
      "Aplica la bucket policy que CloudFront sugiere para autorizar al OAC.",
      "Define index.html como Default root object.",
      "Agrega custom error responses: 403 y 404 → /index.html con código 200 (routing SPA).",
    ],
  },
  {
    title: "3 · Proveedor de identidad OIDC",
    intro:
      "Antes del rol, registra a GitHub como proveedor de identidad federada (OIDC). Así AWS confía en los tokens que emite GitHub Actions, sin guardar access keys en el repo.",
    items: [
      "En el servicio IAM, menú lateral izquierdo → Proveedores de identidad.",
      "Clic en Agregar proveedor para crear el Identity Provider de GitHub.",
      "Tipo de proveedor: OpenID Connect.",
      "URL del proveedor: https://token.actions.githubusercontent.com",
      "Público (Audience): sts.amazonaws.com",
      "Clic en Agregar proveedor para guardar la configuración.",
    ],
  },
  {
    title: "4 · Rol IAM con confianza OIDC y permisos mínimos",
    intro:
      "Crea el rol que GitHub Actions asumirá. La relación de confianza acota qué repositorio y rama pueden asumirlo; los permisos se limitan a lo justo para el deploy.",
    items: [
      "En IAM → Roles → Crear rol.",
      {
        summary:
          "Tipo de entidad de confianza: Identidad web. Completa los campos:",
        items: [
          "Proveedor de identidad: token.actions.githubusercontent.com (el que creaste en el paso 3).",
          "Audience: sts.amazonaws.com.",
          "GitHub organization: tu usuario u organización (en mi caso vnasp). Acota la confianza a tus repos.",
          "GitHub repository: limita a un repo (en mi caso react-s3-cloudfront-oidc) o deja * para todos los tuyos.",
          "GitHub branch: limita a una rama (main) o deja * para cualquiera.",
        ],
      },
      "En Agregar permisos no selecciones ninguna política administrada porque las de S3/CloudFront son demasiado amplias: es mejor una propia con solo lo necesario. Haz clic en Siguiente.",
      "Asigna un nombre al rol, p. ej. github-react-deploy, y revisa la política de confianza. Verás que aún no tiene permisos asignados; haz clic en Crear rol.",
      "Abre el rol recién creado → botón Agregar permisos → Crear política insertada (inline).",
      "Selecciona la pestaña JSON, pega la política de abajo y haz clic en Siguiente.",
      "Dale un nombre a la política, p. ej. Deploy-SPA, y créala.",
      "Guarda el ARN (arn:aws:iam:...) del rol como secret AWS_ROLE_ARN en GitHub (Settings → Secrets and variables → Actions).",
    ],
    code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::react-s3-cloudfront-oidc"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::react-s3-cloudfront-oidc/*"
    },
    {
      "Effect": "Allow",
      "Action": ["cloudfront:CreateInvalidation"],
      "Resource": "*"
    }
  ]
}`,
    tip: "El mismo patrón OIDC funciona con GitLab: registra https://gitlab.com como proveedor OIDC (audience https://gitlab.com) y ajusta la condición de confianza al sub de tu proyecto y rama de GitLab CI/CD.",
  },
  {
    title: "5 · Workflow de GitHub Actions",
    intro:
      "El pipeline construye el SPA, sincroniza los archivos a S3 e invalida la caché de CloudFront en cada push.",
    items: [
      "permissions: id-token: write y contents: read para habilitar OIDC.",
      "aws-actions/configure-aws-credentials con role-to-assume: ${{ secrets.AWS_ROLE_ARN }}.",
      "npm ci && npm run build para generar dist/.",
      "aws s3 sync dist/ s3://mi-landing-spa --delete.",
      'aws cloudfront create-invalidation --distribution-id ... --paths "/*".',
    ],
  },
];

function Guide() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-sm font-medium text-brand-soft">Guía detallada</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-fg">
        Deploy paso a paso a S3 + CloudFront
      </h1>
      <p className="mt-4 text-lg text-muted">
        El recorrido completo de la configuración en consola AWS y el CI/CD.
      </p>

      <div className="relative left-1/2 mt-12 w-screen max-w-5xl -translate-x-1/2 overflow-x-auto px-6 pb-2">
        <FlowDiagram />
      </div>

      <ol className="mt-12 space-y-10">
        {guideSteps.map((step) => (
          <li key={step.title}>
            <h2 className="text-xl font-semibold text-fg">{step.title}</h2>
            <p className="mt-2 text-muted">{step.intro}</p>
            <ul className="mt-4 space-y-2">
              {step.items.map((item) =>
                typeof item === "string" ? (
                  <li key={item} className="flex gap-3 text-fg">
                    <Check className="mt-1 size-4 shrink-0 text-brand-soft" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ) : (
                  <li key={item.summary}>
                    <details className="group rounded-xl border border-line bg-surface">
                      <summary className="flex cursor-pointer list-none items-center gap-2 p-3 font-medium text-fg [&::-webkit-details-marker]:hidden">
                        <ChevronRight className="size-4 shrink-0 text-brand-soft transition-transform group-open:rotate-90" />
                        {item.summary}
                      </summary>
                      <ul className="space-y-2 px-4 pb-4 pl-9">
                        {item.items.map((sub) => (
                          <li key={sub} className="flex gap-3 text-fg">
                            <Check className="mt-1 size-4 shrink-0 text-brand-soft" />
                            <span className="leading-relaxed">{sub}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ),
              )}
            </ul>
            {step.code && (
              <pre className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface p-4 font-mono text-xs leading-relaxed text-fg">
                {step.code}
              </pre>
            )}
            {step.tip && (
              <div className="mt-4 flex gap-3 rounded-xl border border-brand-soft/30 bg-brand-soft/10 p-4">
                <Lightbulb className="mt-0.5 size-5 shrink-0 text-brand-soft" />
                <p className="text-sm leading-relaxed text-fg">{step.tip}</p>
              </div>
            )}
          </li>
        ))}
      </ol>

      <p className="mt-12 text-muted">
        ¿Listo? Vuelve al{" "}
        <Link
          to="/"
          className="text-brand-soft underline-offset-4 hover:underline"
        >
          inicio
        </Link>
        .
      </p>
    </section>
  );
}

export default Guide;
