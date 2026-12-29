/* Telas de exemplo do sistema e demonstração da licitação com 15.000 registros. */
{
  const e = escapar, $ = id => document.getElementById(id);
  document.querySelectorAll('[data-zap]').forEach(a => { a.href = ZAP; });

  const abas = $('abas');
  if (abas) {
    const T = CONTEUDO.sistema.telas;
    abas.innerHTML = T.map(t => `<button type="button">${e(t.nome)}</button>`).join('');
    const abrir = n => {
      [...abas.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      $('tela').innerHTML = `<header><i></i><i></i><i></i><span>${e(T[n].nome)}</span></header><p class="bloco">${e(T[n].texto)}</p>${T[n].linhas.map(l => `<div class="bloco precos"><span>${e(l[0])}</span><b>${e(l[1])}</b></div>`).join('')}`;
    };
    [...abas.children].forEach((b, i) => b.addEventListener('click', () => abrir(i))); abrir(0);
  }

  const partes = $('partes');
  if (partes) {
    const L = CONTEUDO.sistema.novo.partes;
    partes.innerHTML = L.map(l => `<button type="button">${e(l[0])}</button>`).join('');
    const ver = n => { [...partes.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); $('parte').textContent = L[n][1]; };
    [...partes.children].forEach((b, i) => b.addEventListener('click', () => ver(i))); ver(0);
  }

  /* 50 colunas (fornecedores) por 300 linhas (produtos): cada tracinho é um registro */
  const tela = $('registros');
  if (tela) {
    const x = tela.getContext('2d'), COL = 50, LIN = 300, TOTAL = COL * LIN, DURA = 6000;
    const estilo = getComputedStyle(tela), neon = estilo.getPropertyValue('--neon'), fio = estilo.getPropertyValue('--fio');
    const conta = $('conta-registros'), frase = $('frase-registros'), antes = $('ver-antes'), depois = $('ver-depois'), outro = $('outro-fornecedor');
    let vez = 0, abertos = new Set();
    const traco = (c, l) => x.fillRect(c * 20 + 1, l * 2, 17, 1.3);
    const limpar = () => { vez++; abertos = new Set(); x.clearRect(0, 0, 1000, 600); x.globalAlpha = .45; x.fillStyle = fio; for (let c = 0; c < COL; c++) for (let l = 0; l < LIN; l++) traco(c, l); x.globalAlpha = 1; x.fillStyle = neon; };
    const numero = n => { conta.textContent = n.toLocaleString('pt-BR'); };
    const modo = d => { antes.setAttribute('aria-pressed', !d); depois.setAttribute('aria-pressed', d); outro.hidden = !d; };
    const tudo = () => {
      limpar(); modo(false); const eu = vez, t0 = performance.now(); let feito = 0;
      frase.textContent = 'Buscando os produtos de todos os fornecedores antes de mostrar a tela.';
      const anda = t => {
        if (eu !== vez) return;
        const ate = CALMO ? TOTAL : Math.min(TOTAL, Math.max(0, Math.floor((t - t0) / DURA * TOTAL)));
        for (; feito < ate; feito++) traco(feito / LIN | 0, feito % LIN);
        numero(feito);
        if (feito < TOTAL) requestAnimationFrame(anda); else frase.textContent = 'Só agora a tela abriria. No sistema real, essa espera era de 2 minutos.';
      };
      requestAnimationFrame(anda);
    };
    const fornecedor = c => {
      if (abertos.has(c)) return; abertos.add(c); for (let l = 0; l < LIN; l++) traco(c, l);
      numero(abertos.size * LIN);
      frase.textContent = abertos.size === 1 ? 'A tela já abriu, só com o que foi pedido. Toque em outra coluna para buscar mais um fornecedor.' : `${abertos.size} de 50 fornecedores consultados. O resto continua no banco até alguém pedir.`;
      if (abertos.size === COL) outro.hidden = true;
    };
    const demanda = () => { limpar(); modo(true); fornecedor(0); };
    antes.addEventListener('click', tudo); depois.addEventListener('click', demanda);
    outro.addEventListener('click', () => { for (let c = 0; c < COL; c++) if (!abertos.has(c)) return fornecedor(c); });
    tela.addEventListener('click', v => { if (outro.hidden) return; const r = tela.getBoundingClientRect(); fornecedor(Math.max(0, Math.min(COL - 1, Math.floor((v.clientX - r.left) / r.width * COL)))); });
    limpar(); numero(0); modo(false);
    new IntersectionObserver((l, o) => { if (l.some(i => i.isIntersecting)) { o.disconnect(); if (!abertos.size) tudo(); } }, { threshold: .6 }).observe(tela);
  }
}
