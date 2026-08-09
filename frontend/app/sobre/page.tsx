export default function SobrePage() {
  return (
    <main className="shell" style={{ padding: "60px 0 96px", maxWidth: "45rem" }}>
      <h1 style={{ fontFamily: "var(--serif)", fontWeight: 400, fontSize: "2rem" }}>
        Sobre o Zumbi
      </h1>
      <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>
        O Zumbi reúne matérias da imprensa brasileira sobre a população negra e
        expõe o que um modelo de linguagem reconhece em cada texto — pessoas,
        lugares, movimentos, organizações e mais. A ideia é permitir pesquisar a
        cobertura e interpretá-la, sempre com um trecho e um link para a fonte
        original, para não competir com o tráfego dos veículos.
      </p>
    </main>
  );
}
