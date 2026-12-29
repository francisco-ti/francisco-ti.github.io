/* Textos, menu, troca de página e efeitos de texto, botão, linha do tempo e mouse. */
const CALMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const escapar = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
{
  const $ = id => document.getElementById(id), e = escapar, C = CONTEUDO;
  const ex = i => i.exemplo ? '<span class="ex">Exemplo</span>' : '';
  const S = C.sistema, P = S.publico, K = S.cliente, N = S.novo;
  $('lista-sistema').innerHTML = [
    `<h3>${e(P.nome)}</h3><p>${e(P.texto)}</p><ul class="publico">${P.lista.map(l => `<li>${e(l)}</li>`).join('')}</ul><p>${e(P.fim)}</p>`,
    `<h3>${e(S.nome)}</h3><p>${e(S.sigla)}.</p><p>${e(S.texto)}</p>${S.mostrarTelas ? `<span class="ex">Telas de exemplo</span><div class="tipos" id="abas" role="group" aria-label="Partes do sistema"></div><div class="previa tela" id="tela" aria-live="polite"></div><p class="nota">Telas, produtos e valores inventados. As telas do sistema de verdade entram aqui.</p>` : '<a class="botao" data-zap href="#contato">Pedir uma demonstração</a>'}`,
    `<h3>Quem já usa</h3><p class="grande"><b>${e(K.nome)}</b></p>${K.anos ? `<p class="anos"><b>${K.anos}</b> anos com o SIACWIN</p>` : ''}<p>${e(K.texto)}</p>${K.depoimento ? `<blockquote>${ex(K.depoimento)}<p>${e(K.depoimento.texto)}</p></blockquote>` : ''}`,
    N && `<span class="ex">${e(N.etiqueta)}</span><h3>${e(N.nome)}</h3><p>${e(N.sigla)}.</p><p>${e(N.texto)}</p><div class="tipos partes" id="partes" role="group" aria-label="Partes do SIACWEB"></div><p class="grande" id="parte" aria-live="polite"></p>`,
  ].filter(Boolean).map(h => `<div class="etapa"><article class="placa solta">${h}</article></div>`).join('');
  const DEMO = `<div class="demo"><p class="nota">Cada coluna é um fornecedor. Cada tracinho é um produto.</p><div class="tipos" role="group" aria-label="Forma de buscar os dados"><button type="button" id="ver-antes">Antes: buscar tudo</button><button type="button" id="ver-depois">Depois: por demanda</button></div>
    <canvas id="registros" width="1000" height="600" role="img" aria-label="Quadro com 50 colunas de fornecedores e 300 produtos em cada uma"></canvas>
    <p class="placar"><b id="conta-registros">0</b> registros buscados</p><p id="frase-registros"></p><div class="tipos"><button type="button" id="outro-fornecedor" hidden>Abrir outro fornecedor</button></div><p class="nota">Animação ilustrativa e acelerada.</p></div>`;
  $('lista-projetos').innerHTML = C.projetos.map(p => `<div class="etapa"><article class="placa${p.demonstracao ? ' ampla' : ''}"><div class="relato">${ex(p)}<h3>${e(p.nome)}</h3>
    <dl><div><dt>Problema</dt><dd>${e(p.problema)}</dd></div><div><dt>O que foi feito</dt><dd>${e(p.feito)}</dd></div><div><dt>Resultado</dt><dd>${e(p.resultado)}</dd></div></dl></div>${p.demonstracao ? DEMO : ''}</article></div>`).join('');
  $('lista-linguagens').innerHTML = C.linguagens.map(l => `<li><div>${ex(l)}<h3>${e(l.nome)}</h3></div><p>${e(l.texto)}</p></li>`).join('');
  $('lista-trajetoria').insertAdjacentHTML('beforeend', C.trajetoria.map(l => `<article class="marco">${ex(l)}<h3>${e(l.nome)}</h3><p>${e(l.texto)}</p></article>`).join(''));
  $('lista-contato').innerHTML = C.contato.map(l => `<li><b>${e(l.nome)}</b><span>${ex(l)}${/^(https:|mailto:)/.test(l.link) ? `<a href="${e(l.link)}">${e(l.texto)}</a>` : e(l.texto)}</span></li>`).join('');

  /* 1. Letras que se decodificam: cada letra gira e trava da esquerda para a direita */
  const SINAIS = '#%&*+=<>/{}[]01?$@';
  const decifrar = el => {
    if (CALMO || el.dataset.gira) return;
    const letras = [...el.querySelectorAll('i')], t0 = performance.now(), passo = Math.min(75, 900 / letras.length); el.dataset.gira = 1;
    letras.map(l => l.getBoundingClientRect().width).forEach((w, i) => { letras[i].style.width = w + 'px'; }); // a largura não pula enquanto as letras giram
    const vira = t => {
      let falta = false;
      letras.forEach((l, i) => { const fim = t - t0 > 260 + i * passo; if (!fim) falta = true; const c = fim ? l.dataset.c : SINAIS[Math.random() * SINAIS.length | 0]; if (l.textContent !== c) l.textContent = c; l.style.color = fim ? '' : 'var(--neon)'; });
      if (falta) setTimeout(() => requestAnimationFrame(vira), 38); else { delete el.dataset.gira; letras.forEach(l => { l.style.width = ''; }); }
    };
    vira(t0);
  };
  document.querySelectorAll('.decifra').forEach(el => {
    const texto = el.textContent; el.setAttribute('aria-label', texto); if (!/^H/.test(el.tagName)) el.setAttribute('role', 'text');
    el.innerHTML = texto.split(' ').map(p => `<span aria-hidden="true">${[...p].map(c => `<i data-c="${e(c)}" style="font-style:normal">${e(c)}</i>`).join('')}</span>`).join(' ');
    el.addEventListener('pointerenter', () => decifrar(el));
  });
  const olho = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { decifrar(x.target); olho.unobserve(x.target); } }), { threshold: .4 });
  document.fonts.ready.then(() => document.querySelectorAll('.decifra').forEach(el => olho.observe(el)));

  /* 2. Botão elástico: mola com rigidez e atrito, puxada pelo mouse */
  document.querySelectorAll('.botao').forEach(b => {
    if (CALMO) return;
    let x = 0, y = 0, s = 1, vx = 0, vy = 0, vs = 0, ax = 0, ay = 0, as = 1, ativo = false, antes = 0;
    const anda = t => {
      const d = Math.min(.032, (t - antes) / 1000 || .016); antes = t;
      for (let k = 0; k < 2; k++) { const h = d / 2; vx += ((ax - x) * 320 - vx * 13) * h; vy += ((ay - y) * 320 - vy * 13) * h; vs += ((as - s) * 420 - vs * 11) * h; x += vx * h; y += vy * h; s += vs * h; }
      const v = Math.min(.18, Math.hypot(vx, vy) / 2600);
      b.style.transform = `translate(${x}px,${y}px) scale(${s + v},${2 - s - v > .5 ? (s < 1 ? s : 2 - s) - v : .5})`;
      if (Math.abs(vx) + Math.abs(vy) + Math.abs(vs) * 40 + Math.abs(ax - x) + Math.abs(ay - y) + Math.abs(as - s) * 40 > .05) requestAnimationFrame(anda); else { ativo = false; b.style.transform = ''; if (ax || ay || as !== 1) b.style.transform = `translate(${ax}px,${ay}px) scale(${as})`; }
    };
    const acorda = () => { if (!ativo) { ativo = true; antes = performance.now(); requestAnimationFrame(anda); } };
    b.addEventListener('pointermove', v => { if (v.pointerType !== 'mouse') return; const r = b.getBoundingClientRect(); ax = (v.clientX - r.left - r.width / 2 + x) * .28; ay = (v.clientY - r.top - r.height / 2 + y) * .45; acorda(); });
    b.addEventListener('pointerleave', () => { ax = ay = 0; as = 1; acorda(); });
    b.addEventListener('pointerdown', () => { as = .86; acorda(); });
    addEventListener('pointerup', () => { if (as !== 1) { as = 1; vs += 3; acorda(); } });
  });

  /* 3. Linha do tempo que se desenha */
  const barra = document.querySelector('.andamento'), caixa = $('lista-trajetoria'), marcos = [...caixa.querySelectorAll('.marco')];
  const [trilho, fita] = caixa.querySelectorAll('path'); let comprimento = 0, altura = 0;
  const tracar = () => {
    altura = caixa.offsetHeight; let d = 'M22 0', y = 0; const estreito = innerWidth < 761, c = estreito ? 15 : 21;
    d = `M${c} 0`;
    marcos.forEach((m, i) => { const alvo = m.offsetTop + 40, k = i % 2 ? 26 : -26, me = (y + alvo) / 2; if (i) d += ` C${c + k} ${me - 30} ${c - k} ${me + 30} ${c} ${alvo}`; else d += `L${c} ${alvo}`; y = alvo; });
    trilho.setAttribute('d', d); fita.setAttribute('d', d); comprimento = fita.getTotalLength(); fita.style.strokeDasharray = comprimento;
  };
  const links = [...$('topicos').querySelectorAll('a')], secoes = links.map(a => document.querySelector(a.hash));
  let atual;
  const rolar = () => {
    const resto = document.documentElement.scrollHeight - innerHeight; barra.style.transform = `scaleX(${resto > 0 ? scrollY / resto : 0})`;
    if ($('casa').hidden) return;
    const h = innerHeight;
    const b = caixa.getBoundingClientRect(), ponta = Math.max(0, Math.min(1, (h * .62 - b.top) / (altura ? marcos.at(-1).offsetTop + 40 : 1)));
    fita.style.strokeDashoffset = comprimento * (1 - (CALMO ? 1 : ponta));
    marcos.forEach(m => m.classList.toggle('aceso', CALMO || h * .62 > b.top + m.offsetTop + 34));
    let n = -1; secoes.forEach((s, i) => { if (s.getBoundingClientRect().top < h * .5) n = i; }); marcar(n);
  };
  const marcar = n => { if (n === atual) return; atual = n; links.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const a = links[n], l = $('topicos'); if (a) l.scrollTo({ left: a.offsetLeft - l.clientWidth / 2 + a.offsetWidth / 2, behavior: CALMO ? 'auto' : 'smooth' }); };
  addEventListener('scroll', rolar, { passive: true });
  new ResizeObserver(() => { tracar(); rolar(); }).observe(caixa); addEventListener('resize', () => { tracar(); rolar(); });

  /* Página do comércio: uma cortina de código passa e troca o conteúdo */
  const casa = $('casa'), outra = $('pagina-comercio'), folha = document.querySelector('.troca');
  const mostrar = (hash, suave) => {
    const alvo = hash && document.getElementById(hash.slice(1)), pagina = alvo && outra.contains(alvo) ? outra : casa, muda = pagina.hidden;
    const troca = () => { casa.hidden = pagina !== casa; outra.hidden = pagina !== outra; if (pagina === outra) marcar(links.findIndex(a => a.hash === '#comercio')); else atual = null; document.documentElement.style.scrollBehavior = 'auto'; if (alvo) alvo.scrollIntoView(); else scrollTo(0, 0); document.documentElement.style.scrollBehavior = ''; dispatchEvent(new Event('scroll')); dispatchEvent(new Event('trocou')); };
    if (!muda) { if (alvo) alvo.scrollIntoView(); return; }
    if (CALMO || !suave) return troca();
    folha.textContent = Array.from({ length: Math.ceil(innerWidth * innerHeight / 190) }, () => SINAIS[Math.random() * SINAIS.length | 0]).join(''); folha.classList.remove('vai'); void folha.offsetWidth; folha.classList.add('vai'); setTimeout(troca, 400);
  };
  document.addEventListener('click', v => { const a = v.target.closest('a[href^="#"]'); if (!a) return; v.preventDefault(); if (location.hash !== a.hash) history.pushState(null, '', a.hash); mostrar(a.hash, true); });
  addEventListener('popstate', () => mostrar(location.hash, false)); addEventListener('hashchange', () => mostrar(location.hash, false));
  tracar(); mostrar(location.hash, false); rolar();

  /* 4. Em volta do mouse, o cenário vira código. O raio é metade do que era na versão anterior. */
  const tela = $('rastro'), x = tela.getContext('2d'), RAIO = 47, LX = 10, LY = 14; let mx = 0, my = 0, forca = 0, alvo = 0, roda = false, dpr = 1;
  const medir = () => { dpr = Math.min(devicePixelRatio || 1, 2); tela.width = tela.height = (RAIO * 2 + 30) * dpr; };
  const acaso = (a, b, c) => { const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); };
  const CORES = { amarelo: ['#1b1302', '#fffbe3', '#ffd21f', '#c08f00'], verde: ['#03210e', '#f0fff4', '#5dff8f', '#22a855'], preto: ['#0e0f13', '#fff', '#c4c9d8', '#7d8496'], azul: ['#050d3d', '#fff', '#9db8ff', '#5a7bff'] };
  const pintar = t => {
    const [fundo, claro, vivo, fraco] = CORES[document.documentElement.dataset.tom] || CORES.verde;
    forca += (alvo - forca) * .15; const lado = RAIO * 2 + 30, ox = mx - lado / 2, oy = my - lado / 2, tique = Math.floor(t / 70);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, lado, lado); tela.style.transform = `translate(${ox}px,${oy}px)`;
    x.font = '700 13px "IBM Plex Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = Math.floor(ox / LX); i * LX < ox + lado; i++) for (let j = Math.floor(oy / LY); j * LY < oy + lado; j++) {
      const cx = (i + .5) * LX, cy = (j + .5) * LY, d = Math.hypot(cx - mx, cy - my) / RAIO; if (d > 1) continue;
      const v = Math.min(1, (1 - d) * 2.2) * forca; if (acaso(i, j, 0) > v * 1.2) continue;
      x.globalAlpha = v * .82; x.fillStyle = fundo; x.fillRect(cx - ox - LX / 2, cy - oy - LY / 2, LX, LY);
      const k = acaso(i, j, tique); x.globalAlpha = v; x.fillStyle = k > .86 ? claro : k > .4 ? vivo : fraco; x.fillText(SINAIS[k * SINAIS.length | 0], cx - ox, cy - oy);
    }
    if (forca > .02 || alvo) requestAnimationFrame(pintar); else { roda = false; x.clearRect(0, 0, lado, lado); }
  };
  if (!CALMO) {
    medir(); addEventListener('resize', medir);
    addEventListener('pointermove', v => { mx = v.clientX; my = v.clientY; alvo = 1; if (!roda) { roda = true; requestAnimationFrame(pintar); } }, { passive: true });
    const solta = () => { alvo = 0; }; document.addEventListener('pointerleave', solta); addEventListener('pointercancel', solta); addEventListener('pointerup', v => { if (v.pointerType !== 'mouse') solta(); });
  }
}
