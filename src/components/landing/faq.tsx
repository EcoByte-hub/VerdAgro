import { PERGUNTAS_FREQUENTES } from "@/lib/site";

/** Perguntas frequentes em texto visível (o mesmo texto vai para o JSON-LD FAQPage da home). */
export function FAQ() {
  return (
    <section id="perguntas" className="relative bg-palha py-24 sm:py-28" aria-labelledby="perguntas-titulo">
      <div className="container-va">
        <span className="eyebrow text-musgo">Perguntas frequentes</span>
        <h2 id="perguntas-titulo" className="h-section mt-5 max-w-3xl text-mata-900">
          O que o VerdAgro faz, <em className="font-light text-musgo">e o que ele não promete</em>.
        </h2>
        <dl className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {PERGUNTAS_FREQUENTES.map((f) => (
            <div key={f.pergunta} className="border-t border-mata-900/15 pt-6">
              <dt className="font-display text-xl text-mata-900">{f.pergunta}</dt>
              <dd className="mt-3 leading-relaxed text-tinta-soft">{f.resposta}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
