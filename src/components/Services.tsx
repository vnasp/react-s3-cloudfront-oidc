import s3Logo from "../assets/logos/s3.svg";
import cloudfrontLogo from "../assets/logos/cloudfront.svg";
import iamLogo from "../assets/logos/iam.svg";
import githubActionsLogo from "../assets/logos/github-actions.svg";

type Service = {
  logo: string;
  name: string;
  description: string;
};

const services: Service[] = [
  {
    logo: s3Logo,
    name: "Amazon S3",
    description:
      "Bucket privado, sin static website hosting. Guarda los archivos del build; el acceso lo concede solo CloudFront vía OAC.",
  },
  {
    logo: cloudfrontLogo,
    name: "Amazon CloudFront",
    description:
      "CDN con HTTPS y caché en edge. Origin Access Control para leer S3 e invalidación /* tras cada deploy.",
  },
  {
    logo: iamLogo,
    name: "AWS IAM + OIDC",
    description:
      "GitHub Actions asume un rol IAM por confianza federada OIDC. Cero secretos de larga duración en el repo.",
  },
  {
    logo: githubActionsLogo,
    name: "GitHub Actions",
    description:
      "Pipeline de CI/CD: build del SPA, sync de archivos a S3 e invalidación de la caché de CloudFront.",
  },
];

function Services() {
  return (
    <section
      id="servicios"
      className="mx-auto max-w-5xl scroll-mt-20 px-6 py-16"
    >
      <h2 className="text-center text-3xl font-semibold tracking-tight text-fg">
        Componentes de la arquitectura
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-muted">
        Los cuatro servicios que componen la arquitectura del despliegue.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {services.map((service) => (
          <article
            key={service.name}
            className="flex gap-4 rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-brand-soft/50"
          >
            <img
              src={service.logo}
              alt={`Logo de ${service.name}`}
              className="size-12 shrink-0 rounded-lg"
              width={48}
              height={48}
            />
            <div>
              <h3 className="font-semibold text-fg">{service.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {service.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Services;
