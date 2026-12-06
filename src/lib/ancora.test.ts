import { describe, expect, it } from "vitest";
import { textoAncora } from "./ancora";

describe("textoAncora", () => {
  it("põe 'depois de' quando a âncora é só a ação", () => {
    expect(textoAncora("tomar café")).toBe("depois de tomar café");
  });
  it("não repete o conectivo que a pessoa já escreveu", () => {
    expect(textoAncora("depois do café")).toBe("depois do café");
    expect(textoAncora("Antes de dormir")).toBe("Antes de dormir");
    expect(textoAncora("ao chegar em casa")).toBe("ao chegar em casa");
    expect(textoAncora("após o almoço")).toBe("após o almoço");
  });
  it("não confunde palavra que só começa igual", () => {
    expect(textoAncora("aolongo")).toBe("depois de aolongo");
  });
  it("âncora vazia não gera texto", () => {
    expect(textoAncora("  ")).toBe("");
  });
});
