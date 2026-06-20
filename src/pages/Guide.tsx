import { Link } from "react-router-dom";
import { Check, ChevronRight, Lightbulb } from "lucide-react";
import FlowDiagram from "../components/FlowDiagram";
import { guideSteps } from "../data/guideSteps";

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
