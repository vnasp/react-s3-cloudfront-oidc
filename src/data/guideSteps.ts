export type StepItem = string | { summary: string; items: string[] };

export type GuideStep = {
  title: string;
  intro: string;
  items: StepItem[];
  code?: string;
  tip?: string;
};

export const guideSteps: GuideStep[] = [
  {
    title: "1 · Crear el bucket S3 privado",
    intro:
      "El bucket solo almacena los archivos del build. No se expone públicamente: el acceso lo dará CloudFront.",
    items: [
      "En S3 → Buckets de uso general → Crear bucket",
      "Selecciona 'Espacio de nombres regional de cuenta (recomendado)'",
      {
        summary: "Configura el bucket (el resto, por defecto):",
        items: [
          "Prefijo del nombre del bucket: react-s3-cloudfront-oidc.",
          "Ojo con el espacio de nombres regional de cuenta: S3 añade un sufijo y el nombre REAL queda como react-s3-cloudfront-oidc-<account-id>-<región>-<aleatorio> (p. ej. ...-us-east-1-an). Copia ese nombre completo desde la consola: debe ser idéntico en el secret AWS_S3_BUCKET y en el ARN de la política del paso 4, o el rol de deploy no podrá escribir en el bucket.",
          'Mantén activo "Block all public access" — el sitio NO usa static website hosting.',
          "Control de versiones del bucket: Desactivar. Solo guarda artefactos de build reproducibles; el código vive versionado en GitHub.",
          "Cifrado: deja el de por defecto, SSE-S3 (claves administradas por Amazon S3).",
        ],
      },
      "Deja el bucket vacío; el workflow de Github Actions subirá el contenido de dist/.",
    ],
    tip: "¿Qué cifrado elegir? SSE-S3 (por defecto) basta: AES-256 con claves gestionadas por S3, gratis y transparente. SSE-KMS añade control y auditoría por clave, pero cuesta por solicitud y obligaría a dar permisos kms:Decrypt a CloudFront (OAC) y al rol de deploy. DSSE-KMS es doble cifrado para compliance estricto, excesivo aquí. Como el sitio se sirve público de todos modos, el cifrado en reposo es casi una formalidad: SSE-S3 mantiene todo simple.",
  },
  {
    title: "2 · Distribución CloudFront con OAC",
    intro:
      "CloudFront sirve el contenido por HTTPS y cachea en edge. El Origin Access Control le permite leer el bucket privado.",
    items: [
      "En CloudFront → Distributions → Create distribution.",
      {
        summary: "Configura la distribución (el resto, por defecto):",
        items: [
          "Plan: Free ($0/month).",
          "Distribution name: react-s3-cloudfront-oidc.",
          "Domain: por defecto te asignará un xxxxx.cloudfront.net; puedes apuntar un dominio propio (p. ej. .cl) más adelante.",
          "Origin type: Amazon S3.",
          "Origin: clic en Browse S3 y selecciona el bucket que creaste en el paso 1.",
          "Mantén activo 'Allow private S3 bucket access to CloudFront - Recommended': así CloudFront crea el OAC.",
          "Web Application Firewall (WAF): déjalo desactivado; para un portafolio solo añade complejidad y costo.",
        ],
      },
      "Con 'Allow private S3 bucket access - Recommended', CloudFront crea el OAC y aplica la bucket policy automáticamente: no hay que copiarla a mano (en el flujo clásico sí verías un aviso 'Copy policy' para pegarla en S3 → Permisos).",
      "Abre la distribución → pestaña General → Editar → Default root object: index.html.",
      {
        summary:
          "Pestaña Error pages → Create custom error page (para que React Router maneje los deep links):",
        items: [
          "HTTP error code: 403: Forbidden.",
          "Customize error response: Yes.",
          "Response page path: /index.html.",
          "HTTP Response code: 200: OK.",
        ],
      },
      "Repite el mismo bloque para el código 404 (opcional, pero recomendado).",
    ],
    tip: "Origin Access Control (OAC): los usuarios nunca acceden directamente al bucket — solo CloudFront puede leerlo. Por eso el bucket sigue privado (Block all public access activo) y aun así el sitio es accesible: todas las peticiones pasan por CloudFront, que firma la lectura a S3 con el OAC.",
  },
  {
    title: "3 · Proveedor de identidad OIDC",
    intro:
      "Antes del rol, registra a GitHub como proveedor de identidad federada (OIDC). Así AWS confía en los tokens que emite GitHub Actions, sin guardar access keys en el repo.",
    items: [
      "En el servicio IAM, menú lateral izquierdo → Proveedores de identidad.",
      {
        summary:
          "Clic en Agregar proveedor para crear el Identity Provider de GitHub. Completa los campos:",
        items: [
          "Tipo de proveedor: OpenID Connect.",
          "URL del proveedor: https://token.actions.githubusercontent.com",
          "Público (Audience): sts.amazonaws.com",
        ],
      },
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
      "En los ARN usa el nombre REAL del bucket (con el sufijo -<account-id>-<región>-..., no solo el prefijo), o S3 devolverá AccessDenied al hacer el sync.",
      "Dale un nombre a la política, p. ej. Deploy-SPA, y créala.",
      "Guarda el ARN (arn:aws:iam:...) del rol como secret AWS_ROLE_ARN en GitHub (Settings → Secrets and variables → Actions).",
    ],
    code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::react-s3-cloudfront-oidc-<account-id>-us-east-1-xxx"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::react-s3-cloudfront-oidc-<account-id>-us-east-1-xxx/*"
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
      "El pipeline construye el SPA, sincroniza los archivos a S3 e invalida la caché de CloudFront en cada push a main. Crea el archivo .github/workflows/deploy.yml con el contenido de abajo.",
    items: [
      {
        summary:
          "Define estos secrets en GitHub (Settings → Secrets and variables → Actions):",
        items: [
          "AWS_ROLE_ARN: el ARN del rol del paso 4.",
          "AWS_REGION: la región del bucket (en mi caso us-east-1).",
          "AWS_S3_BUCKET: el nombre del bucket (react-s3-cloudfront-oidc).",
          "AWS_CLOUDFRONT_DISTRIBUTION_ID: el ID de la distribución del paso 2.",
        ],
      },
      "permissions: id-token: write (para OIDC) y contents: read (para el checkout).",
      "El job asume el rol vía OIDC (sin access keys), hace npm ci && npm run build, sincroniza dist/ a S3 con --delete e invalida la caché de CloudFront en /*.",
    ],
    code: `name: Deploy a S3 + CloudFront

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  id-token: write
  contents: read

concurrency:
  group: deploy-\${{ github.ref }}
  cancel-in-progress: true

env:
  AWS_REGION: \${{ secrets.AWS_REGION }}
  S3_BUCKET: \${{ secrets.AWS_S3_BUCKET }}
  CLOUDFRONT_DISTRIBUTION_ID: \${{ secrets.AWS_CLOUDFRONT_DISTRIBUTION_ID }}

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm

      - run: npm ci
      - run: npm run build

      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: \${{ secrets.AWS_ROLE_ARN }}
          aws-region: \${{ env.AWS_REGION }}

      - run: aws s3 sync dist/ "s3://\${S3_BUCKET}" --delete

      - run: |
          aws cloudfront create-invalidation \\
            --distribution-id "\${CLOUDFRONT_DISTRIBUTION_ID}" \\
            --paths "/*"`,
  },
];
