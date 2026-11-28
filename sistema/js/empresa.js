// Dados da empresa da Isadora na Visão geral (para copiar quando pedem) e para o contrato.
// Ficam no banco (cons_config, chave "empresa"), não neste arquivo.
(() => {
  const { S, esc, toast, abrirModal, guardarLocal, formCampos, lerCampos } = window.SIS;
  const CAMPOS = [
    { n: "nome", r: "Nome empresarial", full: true },
    { n: "cnpj", r: "CNPJ", ph: "00.000.000/0000-00" }, { n: "porte", r: "Porte", ph: "ME" },
    { n: "cnae_principal", r: "CNAE principal", full: true },
    { n: "cnae_secundario", r: "CNAEs secundários (um por linha)", t: "textarea" },
    { n: "logradouro", r: "Logradouro e número", full: true },
    { n: "bairro", r: "Bairro" }, { n: "cep", r: "CEP" },
    { n: "municipio", r: "Município/UF" },
  ];
  const cfg = () => S.dados.config.find((c) => c.chave === "empresa");
  const dados = () => cfg()?.valor || null;
  const endereco = (e) => [e.logradouro, e.bairro, e.municipio].filter(Boolean).join(", ") + (e.cep ? `, CEP ${e.cep}` : "");

  function cartao() {
    if (DB.faltando.has("config")) return "";
    const e = dados();
    if (!e) return `<section class="pp-card emp-card"><div class="pp-card-cab"><h2>Dados da empresa</h2><button class="botao-sec" data-acao="emp-editar">Cadastrar</button></div><p class="sem">Cadastre CNPJ, nome empresarial e endereço para ter tudo à mão quando pedirem.</p></section>`;
    const linhas = [["Nome empresarial", e.nome], ["CNPJ", e.cnpj], ["Porte", e.porte], ["CNAE principal", e.cnae_principal],
      ...String(e.cnae_secundario || "").split("\n").map((x) => x.trim()).filter(Boolean).map((x, i, a) => [a.length > 1 ? `CNAE secundário ${i + 1}` : "CNAE secundário", x]),
      ["Logradouro", e.logradouro], ["Bairro", e.bairro], ["CEP", e.cep], ["Município", e.municipio], ["Endereço completo", endereco(e)]].filter((l) => l[1]);
    return `<section class="pp-card emp-card"><div class="pp-card-cab"><h2>Dados da empresa</h2><span class="pp-item-acoes"><button class="botao-sec" data-acao="emp-copiar-tudo">Copiar tudo</button><button class="botao-sec" data-acao="emp-editar">Editar</button></span></div>
      <dl class="emp-lista">${linhas.map(([r, v]) => `<div><dt>${esc(r)}</dt><dd>${esc(v)}</dd><button class="mini" data-acao="emp-copiar" data-v="${esc(v)}" title="Copiar ${esc(r)}">Copiar</button></div>`).join("")}</dl></section>`;
  }
  async function copiar(texto, aviso) {
    try { await navigator.clipboard.writeText(texto); }
    catch (e) { const t = document.createElement("textarea"); t.value = texto; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    toast(aviso);
  }
  Object.assign(SIS.acoes, {
    "emp-copiar": (el) => copiar(el.dataset.v, "Copiado."),
    "emp-copiar-tudo": () => { const e = dados(); copiar([["Nome empresarial", e.nome], ["CNPJ", e.cnpj], ["Porte", e.porte], ["CNAE principal", e.cnae_principal], ["CNAE secundário", String(e.cnae_secundario || "").split("\n").filter(Boolean).join("; ")], ["Endereço", endereco(e)]].filter((l) => l[1]).map((l) => l.join(": ")).join("\n"), "Dados da empresa copiados."); },
    "emp-editar": () => {
      abrirModal("Dados da empresa", formCampos(CAMPOS, dados() || {}), async (f) => {
        const atual = cfg();
        guardarLocal("config", await DB.salvar("config", { ...(atual ? { id: atual.id } : {}), chave: "empresa", valor: lerCampos(f, CAMPOS) }));
        toast("Dados da empresa salvos.");
      });
      document.querySelector(".modal").classList.add("modal-larga");
    },
  });
  SIS.empresa = { cartao, dados, endereco };
})();
