import Link from "next/link";
import { META_ADESAO } from "@/lib/indicadores";
import { iniciais, obterSessao } from "@/lib/perfil";
import { FraseCartao } from "@/components/frase-cartao";
import { obterFraseDoDia } from "@/lib/frase-do-dia-servidor";
import { obterHoje } from "@/lib/hoje";
import { AjustesPendentes } from "./ajustes-pendentes";
import { CheckinLista } from "./checkin-lista";

const LETRAS_SEMANA = ["S", "T", "Q", "Q", "S", "S", "D"];
const ALTURA_GRAFICO = 56;

function cabecalho(agora: string, fuso: string) {
  const d = new Date(agora);
  const partes = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-BR", { timeZone: fuso, ...o }).format(d).replace(".", "").toUpperCase();
  const hora = Number(new Intl.DateTimeFormat("en-GB", { timeZone: fuso, hour: "2-digit", hourCycle: "h23" }).format(d));
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
  return { data: `${partes({ weekday: "short" })} · ${partes({ day: "2-digit" })} ${partes({ month: "short" })}`, saudacao };
}

const pct = (t: number | null) => (t === null ? "—" : `${Math.round(t * 100)}%`);

export default async function Hoje() {
  const [{ email }, h, frase] = await Promise.all([obterSessao(), obterHoje(), obterFraseDoDia()]);
  const { data, saudacao } = cabecalho(h.agora, h.fuso);

  return (
    <>
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs tracking-[0.08em] text-text-2">
            {data} · SEMANA {h.semanaAtual}/8
          </span>
          <h1 className="text-[26px] font-bold">
            {saudacao}, {h.nome}
          </h1>
        </div>
        <Link
          href="/perfil"
          aria-label="Perfil"
          className="pressionavel rounded-2xl p-[2px] shadow-[var(--acento-brilho)]"
          style={{ background: "var(--acento-grad)" }}
        >
          <span className="flex size-11 items-center justify-center rounded-[14px] bg-surface text-sm font-semibold">
            {iniciais(h.nome, email)}
          </span>
        </Link>
      </div>

      {!h.temHabitos ? (
        <div className="flex flex-col gap-3 cartao-vago p-5">
          <p className="text-[15px] leading-normal">Seu check-in começa na semana 2. Primeiro, conclua o inventário.</p>
          {h.licao && (
            <Link
              href={`/licao/${h.licao.id}`}
              className="flex h-12 items-center justify-center rounded-2xl botao-primario text-[15px] font-bold text-on-accent"
            >
              {h.licao.titulo}
            </Link>
          )}
        </div>
      ) : (
        <>
          <CheckinLista hoje={h.dia} ontem={h.ontem} cartoesHoje={h.cartoesHoje} cartoesOntem={h.cartoesOntem} />
          <AjustesPendentes ajustes={h.ajustesPendentes} />
          <div className="grid grid-cols-3 gap-2">
            <Indicador rotulo="HOJE" valor={`${h.indicadores.hoje.feitos}/${h.indicadores.hoje.previstos}`} />
            <Indicador rotulo="ADESÃO SEM." valor={pct(h.indicadores.adesaoSemana)} destaque />
            <Indicador rotulo="SEM FALHA 2X" valor={`${h.indicadores.semFalha2x}d`} />
          </div>

          <div className="flex flex-col gap-2.5 cartao px-4 pt-4 pb-3">
            <div className="flex justify-between font-mono text-[10px] text-text-2">
              <span className="tracking-[0.06em]">ESTA SEMANA</span>
              <span>meta {META_ADESAO * 100}%</span>
            </div>
            <div
              className="relative flex items-end gap-2"
              style={{ height: ALTURA_GRAFICO }}
              role="img"
              aria-label={`Adesão por dia desta semana: ${h.semana
                .map((s, i) => (s.taxa === null ? null : `${LETRAS_SEMANA[i]} ${pct(s.taxa)}`))
                .filter(Boolean)
                .join(", ")}`}
            >
              <div
                className="absolute inset-x-0 border-t border-dashed border-text-2 opacity-60"
                style={{ bottom: ALTURA_GRAFICO * META_ADESAO }}
              />
              {h.semana.map((s) => (
                <div key={s.dia} className="flex h-full flex-1 flex-col justify-end">
                  {s.taxa === null ? (
                    <div className="trilho-fundo h-1.5 rounded-full" />
                  ) : (
                    <div
                      className={`rounded-[7px] ${s.hoje ? "barra-acento ring-2 ring-accent/40 ring-offset-2 ring-offset-surface" : "bg-accent-mid"}`}
                      style={{ height: Math.max(6, Math.round(s.taxa * ALTURA_GRAFICO)) }}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-2" aria-hidden="true">
              {h.semana.map((s, i) => (
                <span key={s.dia} className={`flex-1 text-center font-mono text-[10px] ${s.hoje ? "font-semibold text-accent" : "text-text-2"}`}>
                  {LETRAS_SEMANA[i]}
                </span>
              ))}
            </div>
          </div>

        </>
      )}

      {h.licao && h.temHabitos && (
        <Link href={`/licao/${h.licao.id}`} className="flex items-center gap-3.5 cartao-acento pressionavel px-4 py-4">
          <span className="flex grow flex-col gap-0.5">
            <span className="font-mono text-[11px] font-semibold tracking-[0.06em]">
              LIÇÃO DA SEMANA · {h.licao.duracao} MIN
            </span>
            <span className="text-base font-bold">{h.licao.titulo}</span>
          </span>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-on-accent/12 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25)]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </Link>
      )}

      {/* A frase fecha a tela: primeiro o que fazer agora (check-in), depois como está indo, depois o que aprender. */}
      {frase && <FraseCartao {...frase} />}
    </>
  );
}

function Indicador({ rotulo, valor, destaque }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 cartao p-3.5 ${destaque ? "cartao-ativo" : ""}`}>
      <span className="font-mono text-[10px] tracking-[0.06em] text-text-2">{rotulo}</span>
      <span className={`font-mono text-[26px] font-semibold ${destaque ? "numero-brilho text-accent" : ""}`}>{valor}</span>
    </div>
  );
}
