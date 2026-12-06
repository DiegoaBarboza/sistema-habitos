import Link from "next/link";
import { resumoConclusao } from "@/lib/conteudo/resumo";
import { obterModuloAtual } from "@/lib/modulo-servidor";
import { TOTAL_SEMANAS } from "@/lib/regras/liberacao";
import { criarClienteServidor } from "@/lib/supabase/server";
import { obterSemanas, type SemanaDoModulo } from "@/lib/semanas";

export default async function Semanas() {
  const supabase = await criarClienteServidor();
  const [semanas, modulo, { data: emBreve }] = await Promise.all([
    obterSemanas(),
    obterModuloAtual(),
    supabase.from("modulos").select("id, titulo").eq("status", "em_breve").order("ordem"),
  ]);

  const concluidas = semanas.filter((s) => s.estado === "concluida").length;
  const pct = Math.round((concluidas / TOTAL_SEMANAS) * 100);

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span className="rotulo text-xs">Módulo {modulo.ordem}</span>
        <h1 className="text-[28px] font-bold">{modulo.titulo}</h1>
      </div>

      <div className="flex flex-col gap-2.5 cartao px-4 py-3.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] font-semibold">
            {concluidas} de {TOTAL_SEMANAS} semanas concluídas
          </span>
          <span className="font-mono text-[13px] text-accent">{pct}%</span>
        </div>
        <div
          className="trilho-fundo h-2.5 rounded-full"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Semanas concluídas"
        >
          <div className="barra-acento h-full rounded-full" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ol className="flex flex-col gap-2">
        {semanas.map((s) => (
          <li key={s.semana}>
            <LinhaSemana semana={s} />
          </li>
        ))}
      </ol>

      {emBreve && emBreve.length > 0 && (
        <section aria-labelledby="outros-modulos" className="mt-1.5 flex flex-col gap-2">
          <h2 id="outros-modulos" className="text-[15px] font-semibold">
            Outros módulos
          </h2>
          {emBreve.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between cartao-vago px-4 py-3.5"
            >
              <span className="font-semibold text-text-2">{m.titulo}</span>
              <span className="font-mono text-[11px] text-text-2">EM BREVE</span>
            </div>
          ))}
        </section>
      )}
    </>
  );
}

function LinhaSemana({ semana: s }: { semana: SemanaDoModulo }) {
  const href = `/licao/${s.licao.id}`;
  const subtitulo =
    s.estado === "concluida"
      ? resumoConclusao(s.licao.tipo_exercicio, s.progresso?.respostas ?? {})
      : s.estado === "atual"
        ? s.progresso?.iniciada_em
          ? "Em andamento · exercício pendente"
          : `Não iniciada · ${s.licao.duracao_min} min`
        : (s.motivo ?? "Bloqueada");

  const conteudo = (
    <>
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
          s.estado === "bloqueada" ? "trilho-fundo" : "barra-acento shadow-[var(--acento-brilho)]"
        }`}
      >
        {s.estado === "concluida" && (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--on-accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 8.5l3 3 7-7" />
          </svg>
        )}
        {s.estado === "atual" && (
          <span className="font-mono text-[13px] font-semibold text-on-accent">{s.semana}</span>
        )}
        {s.estado === "bloqueada" && (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        )}
      </span>
      <span className="flex min-w-0 grow flex-col gap-0.5">
        <span className="font-mono text-[10px] tracking-[0.06em] text-text-2">SEMANA {s.semana}</span>
        <span className="text-[15px] font-semibold">{s.licao.titulo}</span>
        <span className="text-xs text-text-2">{subtitulo}</span>
      </span>
    </>
  );

  const base = "flex items-center gap-3.5 px-3.5 py-3.5";

  if (s.estado === "atual") {
    return (
      <div className={`${base} cartao cartao-ativo`}>
        {conteudo}
        <Link
          href={href}
          className="flex h-10 shrink-0 items-center rounded-xl botao-primario px-3.5 text-[13px] font-bold text-on-accent"
        >
          Continuar
        </Link>
      </div>
    );
  }
  if (s.estado === "concluida") {
    return (
      <Link href={href} className={`${base} cartao pressionavel`} aria-label={`Semana ${s.semana}: ${s.licao.titulo}, concluída. Abrir para consultar`}>
        {conteudo}
      </Link>
    );
  }
  return <div className={`${base} cartao-vago opacity-80`}>{conteudo}</div>;
}
