import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

type Step = {
  title: string
  summary: string
}

const steps: Step[] = [
  {
    title: '1 · Bucket S3 privado',
    summary:
      'Crea un bucket sin acceso público y con "Block all public access" activo. Aquí vivirán los archivos del build de Vite.',
  },
  {
    title: '2 · CloudFront + OAC',
    summary:
      'Crea una distribución con el bucket como origen y un Origin Access Control. Define index.html como default root object.',
  },
  {
    title: '3 · IAM Role + OIDC',
    summary:
      'Configura el proveedor OIDC de GitHub y un rol IAM con trust policy para que el workflow lo asuma sin access keys.',
  },
  {
    title: '4 · GitHub Actions',
    summary:
      'Workflow que hace build, sincroniza los archivos a S3 e invalida la caché de CloudFront (/*) en cada push.',
  },
]

function StepsSlider() {
  const [index, setIndex] = useState(0)
  const total = steps.length
  const step = steps[index]

  const go = (delta: number) => {
    setIndex((current) => (current + delta + total) % total)
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h2 className="text-center text-3xl font-semibold tracking-tight text-fg">
        Pasos para el deploy
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-center text-muted">
        El flujo completo en cuatro pasos. ¿Quieres el detalle?{' '}
        <Link to="/guide" className="text-brand-soft underline-offset-4 hover:underline">
          Lee la guía
        </Link>
        .
      </p>

      <div className="mt-10 rounded-2xl border border-line bg-surface p-8">
        <div className="flex min-h-40 flex-col items-center justify-center text-center">
          <h3 className="text-xl font-semibold text-brand-soft">{step.title}</h3>
          <p className="mt-3 max-w-lg leading-relaxed text-fg">{step.summary}</p>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Paso anterior"
            className="rounded-full border border-line p-2 text-fg transition-colors hover:border-brand hover:text-fg"
          >
            <ChevronLeft className="size-5" />
          </button>

          <div className="flex gap-2" role="tablist" aria-label="Pasos">
            {steps.map((s, i) => (
              <button
                key={s.title}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Ir al paso ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`size-2.5 rounded-full transition-colors ${
                  i === index ? 'bg-brand' : 'bg-line hover:bg-muted'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Paso siguiente"
            className="rounded-full border border-line p-2 text-fg transition-colors hover:border-brand hover:text-fg"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
    </section>
  )
}

export default StepsSlider
