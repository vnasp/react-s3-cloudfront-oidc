import { ArrowRight, Lock } from "lucide-react";
import type { ComponentType } from "react";
import reactLogo from "../assets/react.svg";
import githubActionsLogo from "../assets/logos/github-actions.svg";
import iamLogo from "../assets/logos/iam.svg";
import s3Logo from "../assets/logos/s3.svg";
import cloudfrontLogo from "../assets/logos/cloudfront.svg";

type Node = {
  name: string;
  caption: string;
  /** Logo SVG (URL) o icono de Lucide */
  logo?: string;
  Icon?: ComponentType<{ className?: string }>;
};

const nodes: Node[] = [
  { name: "React", caption: "Build estático", logo: reactLogo },
  { name: "GitHub Actions", caption: "CI/CD", logo: githubActionsLogo },
  { name: "OIDC", caption: "Identidad federada", Icon: Lock },
  { name: "IAM Role", caption: "Permisos temporales", logo: iamLogo },
  { name: "Amazon S3", caption: "Sitio estático", logo: s3Logo },
  { name: "Amazon CloudFront", caption: "CDN + HTTPS", logo: cloudfrontLogo },
];

function FlowDiagram() {
  return (
    <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-start">
      {nodes.map((node, i) => (
        <div
          key={node.name}
          className="flex flex-col items-center gap-3 lg:flex-row"
        >
          <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-5 text-center lg:w-32">
            <div className="flex size-12 items-center justify-center">
              {node.logo ? (
                <img
                  src={node.logo}
                  alt={`Logo de ${node.name}`}
                  className="size-10"
                  width={40}
                  height={40}
                />
              ) : node.Icon ? (
                <node.Icon className="size-9 text-brand" />
              ) : null}
            </div>
            <div>
              <p className="text-sm font-semibold text-fg">{node.name}</p>
              <p className="mt-0.5 text-xs text-muted">{node.caption}</p>
            </div>
          </div>

          {i < nodes.length - 1 && (
            <ArrowRight className="size-5 shrink-0 rotate-90 text-muted lg:rotate-0" />
          )}
        </div>
      ))}
    </div>
  );
}

export default FlowDiagram;
