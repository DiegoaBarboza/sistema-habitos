// "depois de {âncora}", sem repetir quando a pessoa já escreveu "depois do café", "antes de dormir", "ao chegar"...
const JA_TEM_CONECTIVO = /^(depois|antes|após|apos|ao|quando|logo|assim que|enquanto)(?=\s|$)/i;

export function textoAncora(ancora: string) {
  const a = ancora.trim();
  if (!a) return "";
  return JA_TEM_CONECTIVO.test(a) ? a : `depois de ${a}`;
}
