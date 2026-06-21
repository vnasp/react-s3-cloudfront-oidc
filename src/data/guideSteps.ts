export type StepItem = string | { summary: string; items: string[] };

export type GuideStep = {
  /** Nombre del hito en el checklist. */
  title: string;
  /** Mensaje que se muestra al marcar el hito como completado. */
  doneLabel: string;
  intro: string;
  items: StepItem[];
  /** Bloque de código (IAM, workflow). Se muestra colapsado por defecto. */
  code?: string;
  /** Etiqueta del desplegable que envuelve al código. */
  codeLabel?: string;
  tip?: string;
  tip2?: string;
};

export const guideSteps: GuideStep[] = [
  {
    title: "Crear bucket S3",
    doneLabel: "Bucket S3 creado",
    intro:
      "El bucket solo almacena los archivos del build. No se expone públicamente: el acceso lo dará CloudFront.",
    items: [
      "En S3 → Buckets de uso general → Crear bucket",
      "Selecciona 'Espacio de nombres regional de cuenta (recomendado)'",
      {
        summary: "Configura el bucket (el resto, por defecto):",
        items: [
          "Prefijo del nombre del bucket: react-s3-cloudfront-oidc.",
          'Mantén activo "Block all public access" — el sitio NO usa static website hosting.',
          "Control de versiones del bucket: Desactivar. Solo guarda artefactos de build reproducibles; el código vive versionado en GitHub.",
          "Cifrado: deja el de por defecto, SSE-S3 (claves administradas por Amazon S3).",
        ],
      },
      "Deja el bucket vacío; el workflow de Github Actions subirá el contenido de dist/.",
    ],
    tip: 'Si eliges "espacio de nombres regional de cuenta", AWS añadirá un sufijo al bucket. Copia el nombre REAL desde la consola y úsalo en AWS_S3_BUCKET y en la política IAM.',
  },
  {
    title: "Crear distribución CloudFront",
    doneLabel: "Distribución CloudFront creada",
    intro:
      "CloudFront sirve el contenido por HTTPS y cachea en edge. El Origin Access Control le permite leer el bucket privado.",
    items: [
      "En CloudFront → Distributions → Create distribution.",
      {
        summary: "Configura la distribución (el resto, por defecto):",
        items: [
          "Plan: Free ($0/month).",
          "Distribution name: react-s3-cloudfront-oidc.",
          "Origin type: Amazon S3.",
          "Origin: clic en Browse S3 y selecciona el bucket que creaste en el paso 1.",
          "Mantén activo 'Allow private S3 bucket access to CloudFront - Recommended': así CloudFront crea el OAC.",
          "Web Application Firewall (WAF): déjalo desactivado; para un portafolio solo añade complejidad y costo.",
        ],
      },
      "Configura Default root object: index.html.",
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
      "Guarda el Distribution ID como secret AWS_CLOUDFRONT_DISTRIBUTION_ID (lo usarás en el paso de secrets).",
    ],
    tip: "Origin Access Control (OAC): permite que CloudFront lea el bucket privado sin exponer S3 a Internet. Con la opción 'Allow private S3 bucket access to CloudFront - Recommended', AWS crea el OAC y actualiza automáticamente la bucket policy. Por eso el bucket puede mantener 'Block all public access' activo y aun así servir el sitio a través de CloudFront.",
  },
  {
    title: "Configurar OIDC",
    doneLabel: "Proveedor OIDC configurado",
    intro:
      "Registra a GitHub como proveedor OIDC para que GitHub Actions obtenga credenciales temporales de AWS sin usar access keys.",
    items: [
      "En el servicio IAM, menú lateral izquierdo → Proveedores de identidad.",
      {
        summary: "Configura el proveedor OIDC:",
        items: [
          "Tipo de proveedor: OpenID Connect.",
          "URL del proveedor: https://token.actions.githubusercontent.com",
          "Público (Audience): sts.amazonaws.com",
        ],
      },
      "Clic en Agregar proveedor para guardar la configuración.",
    ],
    tip: "OIDC elimina la necesidad de guardar AWS_ACCESS_KEY_ID y AWS_SECRET_ACCESS_KEY en GitHub Secrets.",
  },
  {
    title: "Crear rol IAM",
    doneLabel: "Rol IAM creado",
    intro:
      "Crea el rol que GitHub Actions asumirá. La relación de confianza acota qué repositorio y rama pueden asumirlo; los permisos se limitan a lo justo para el deploy.",
    items: [
      "En IAM → Roles → Crear rol.",
      {
        summary:
          "Tipo de entidad de confianza: Identidad web. Completa los campos:",
        items: [
          "Proveedor de identidad: token.actions.githubusercontent.com (el que creaste en el paso de OIDC).",
          "Audience: sts.amazonaws.com.",
          "GitHub organization: tu usuario u organización.",
          "GitHub repository: limita a un repositorio concreto (recomendado) o usa * para todos los repos de tu organización.",
          "GitHub branch: limita a una rama (por ejemplo main) o usa * para cualquiera.",
        ],
      },
      "No adjuntes políticas administradas de S3 o CloudFront. Crearás una política mínima en el siguiente paso.",
      "Asigna un nombre al rol, p. ej. github-react-deploy, y revisa la política de confianza. Verás que aún no tiene permisos asignados; haz clic en Crear rol.",
      "Abre el rol recién creado → botón Agregar permisos → Crear política insertada (inline).",
      "Selecciona la pestaña JSON, pega la política de abajo y haz clic en Siguiente.",
      "Dale un nombre a la política, p. ej. Deploy-SPA, y créala.",
      "Guarda el ARN (arn:aws:iam:...) del rol como secret AWS_ROLE_ARN (lo usarás en el paso de secrets).",
    ],
    codeLabel: "Ver política IAM (JSON)",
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
    tip2: "En los ARN usa el nombre REAL del bucket (incluyendo el sufijo que AWS añade al crear el bucket). Si usas solo el prefijo, S3 devolverá AccessDenied al ejecutar aws s3 sync.",
  },
  {
    title: "Configurar GitHub Secrets",
    doneLabel: "Secrets configurados",
    intro:
      "El workflow lee la configuración de AWS desde secrets del repositorio, nunca desde el código. Ve a Settings → Secrets and variables → Actions → New repository secret y crea los siguientes secrets:",
    items: [
      "AWS_ROLE_ARN: el ARN del rol del paso del rol IAM.",
      "AWS_S3_BUCKET: el nombre REAL del bucket (con el sufijo del namespace regional).",
      "AWS_CLOUDFRONT_DISTRIBUTION_ID: el ID de la distribución del paso de CloudFront.",
    ],
    tip: "Son secrets, no variables: aunque el ARN o el ID no son contraseñas, mantenerlos como secrets evita exponer detalles de tu cuenta en un repo público.",
  },
  {
    title: "Ejecutar primer deploy",
    doneLabel: "Primer deploy ejecutado",
    intro:
      "El pipeline construye el SPA, sincroniza los archivos a S3 e invalida la caché de CloudFront en cada push a main. Crea el archivo .github/workflows/deploy.yml con el contenido de abajo y haz push.",
    items: [
      "Crea .github/workflows/deploy.yml",
      "El workflow usa permissions: id-token: write y contents: read.",
      "Instala dependencias, genera el build, sube dist/ a S3 e invalida CloudFront con /*.",
      "Haz commit y push a main: eso dispara el workflow. Sigue la ejecución en la pestaña Actions del repo.",
    ],
    codeLabel: "Ver workflow (deploy.yml)",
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
  AWS_REGION: us-east-1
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
  {
    title: "Verificar sitio online",
    doneLabel: "Sitio verificado online",
    intro:
      "Con el workflow en verde, confirma que el sitio se sirve desde CloudFront y que el routing del SPA funciona.",
    items: [
      "Abre la URL de CloudFront (xxxxx.cloudfront.net) o tu dominio: la landing debe cargar por HTTPS.",
      "Prueba un deep link: navega a /guide y recarga la URL directa. Debe seguir cargando (gracias al fallback 403/404 → index.html del paso de CloudFront), no un error de S3.",
      "Visita una ruta inexistente para comprobar que React Router muestra la página 404 de la aplicación.",
      "Tras un nuevo deploy, haz un hard refresh para comprobar que la invalidación de caché surtió efecto y ves los cambios.",
    ],
    tip: "Si ves contenido viejo, recuerda que CloudFront cachea en edge: la invalidación /* del workflow puede tardar un minuto en propagarse. Un hard refresh (Cmd/Ctrl+Shift+R) ayuda a descartar la caché del navegador.",
  },
];
