import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  ChevronRight,
  CircleCheckBig,
  Circle,
  Code2,
  Lightbulb,
} from "lucide-react";
import FlowDiagram from "../components/FlowDiagram";
import { guideSteps } from "../data/guideSteps";
import type { StepItem } from "../data/guideSteps";

const STORAGE_KEY = "guide-progress";

function SubItem({ text }: { text: string }) {
  return (
    <li className="flex gap-3 text-fg">
      <Check className="mt-1 size-4 shrink-0 text-brand-soft" />
      <span className="leading-relaxed">{text}</span>
    </li>
  );
}

function Item({ item }: { item: StepItem }) {
  if (typeof item === "string") {
    return <SubItem text={item} />;
  }
  return (
    <li>
      <details className="group/sub rounded-xl border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-3 font-medium text-fg [&::-webkit-details-marker]:hidden">
          <ChevronRight className="size-4 shrink-0 text-brand-soft transition-transform group-open/sub:rotate-90" />
          {item.summary}
        </summary>
        <ul className="space-y-2 px-4 pb-4 pl-9">
          {item.items.map((sub) => (
            <SubItem key={sub} text={sub} />
          ))}
        </ul>
      </details>
    </li>
  );
}

function Guide() {
  const [done, setDone] = useState<Record<number, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const toggle = (index: number) => {
    setDone((prev) => {
      const next = { ...prev, [index]: !prev[index] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignora almacenamiento no disponible */
      }
      return next;
    });
  };

  const total = guideSteps.length;
  const completed = guideSteps.filter((_, i) => done[i]).length;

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

      <div className="mt-12 flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4">
        <div>
          <p className="font-medium text-fg">Tu progreso</p>
          <p className="text-sm text-muted">
            {completed} de {total} hitos completados
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="h-2 w-32 overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-valuenow={completed}
            aria-valuemin={0}
            aria-valuemax={total}
          >
            <div
              className="h-full rounded-full bg-brand-soft transition-all"
              style={{ width: `${(completed / total) * 100}%` }}
            />
          </div>
          <span className="text-sm font-medium tabular-nums text-fg">
            {Math.round((completed / total) * 100)}%
          </span>
        </div>
      </div>

      <ol className="mt-8 space-y-4">
        {guideSteps.map((step, index) => {
          const isDone = !!done[index];
          return (
            <li key={step.title}>
              <details className="group overflow-hidden rounded-2xl border border-line bg-surface/40">
                <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggle(index);
                    }}
                    aria-pressed={isDone}
                    aria-label={
                      isDone
                        ? `Desmarcar: ${step.title}`
                        : `Marcar como completado: ${step.title}`
                    }
                    className="shrink-0 rounded-full transition-colors hover:opacity-80"
                  >
                    {isDone ? (
                      <CircleCheckBig className="size-6 text-brand-soft" />
                    ) : (
                      <Circle className="size-6 text-muted" />
                    )}
                  </button>

                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-fg">
                      <span className="mr-2 font-mono text-sm text-brand-soft">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {isDone ? step.doneLabel : step.title}
                    </h2>
                  </div>

                  <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-open:rotate-90" />
                </summary>

                <div className="border-t border-line px-5 pb-6 pt-4">
                  <p className="text-muted">{step.intro}</p>
                  <ul className="mt-4 space-y-2">
                    {step.items.map((item) => (
                      <Item
                        key={typeof item === "string" ? item : item.summary}
                        item={item}
                      />
                    ))}
                  </ul>

                  {step.code && (
                    <details className="group/code mt-4 overflow-hidden rounded-xl border border-line bg-surface">
                      <summary className="flex cursor-pointer list-none items-center gap-2 p-3 text-sm font-medium text-fg [&::-webkit-details-marker]:hidden">
                        <Code2 className="size-4 shrink-0 text-brand-soft" />
                        {step.codeLabel ?? "Ver código"}
                        <ChevronRight className="ml-auto size-4 shrink-0 text-muted transition-transform group-open/code:rotate-90" />
                      </summary>
                      <pre className="overflow-x-auto border-t border-line p-4 font-mono text-xs leading-relaxed text-fg">
                        {step.code}
                      </pre>
                    </details>
                  )}

                  {[step.tip, step.tip2]
                    .filter((tip): tip is string => !!tip)
                    .map((tip) => (
                      <div
                        key={tip}
                        className="mt-4 flex gap-3 rounded-xl border border-brand-soft/30 bg-brand-soft/10 p-4"
                      >
                        <Lightbulb className="mt-0.5 size-5 shrink-0 text-brand-soft" />
                        <p className="text-sm leading-relaxed text-fg">{tip}</p>
                      </div>
                    ))}
                </div>
              </details>
            </li>
          );
        })}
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
