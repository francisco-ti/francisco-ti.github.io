/* Gráficos, montador de site e simulador da página "Site para comércio". */
{
  const $ = id => document.getElementById(id), e = escapar, num = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  document.querySelectorAll('.barras').forEach(b => {
    b.innerHTML = b.dataset.v.split('|').map((l, n) => { const [nome, v, forte] = l.split(':'); return `<div class="barra${forte ? ' forte' : ''}" style="--v:${v / b.dataset.max};--n:${n}"><span>${e(nome)}</span><div><i></i><b>${b.dataset.mais || ''}${num.format(v)}%</b></div></div>`; }).join('');
    if (CALMO) return;
    b.classList.add('espera'); const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) { b.classList.remove('espera'); o.disconnect(); } }, { threshold: .3 }); o.observe(b);
  });
  $('lojas').innerHTML = Array.from({ length: 10 }, (_, i) => { const s = i < 5, c = s ? '#4dff85' : '#3f6a4e';
    return `<svg viewBox="0 0 60 56"><path d="M7 24h46v29H7z" fill="${s ? '#0c2a17' : '#07140c'}" stroke="${s ? '#d6ffe0' : '#3f6a4e'}" stroke-width="2.5"/>${[0, 1, 2, 3, 4].map(k => `<path d="M${5 + k * 10} 6h10v15a5 5 0 0 1-10 0z" fill="${k % 2 ? '#07140c' : c}" stroke="${s ? '#d6ffe0' : '#3f6a4e'}" stroke-width="2"/>`).join('')}<path d="M38 34h9v19h-9z" fill="${c}"/>${s ? '<path d="M12 33h20v13H12z" fill="#020703"/><path d="M16 36l4 3.500-4 3.500M22 43h6" stroke="#4dff85" stroke-width="2" fill="none"/>' : '<path d="M12 33h20v13H12z" fill="none" stroke="#3f6a4e" stroke-width="2" stroke-dasharray="3 3"/>'}</svg>`; }).join('');

  /* mapa da região */
  const ACIMA = ['Valparaíso', 'Mirandópolis', 'Buritama'], PERTO = ['Birigui', 'Guararapes', 'Penápolis', 'Valparaíso', 'Buritama', 'Mirandópolis', 'Promissão', 'Lins', 'Tupã', 'Votuporanga', 'Adamantina', 'José Bonifácio'], milhar = v => v.toLocaleString('pt-BR');
  $('mapa').innerHTML = `<svg viewBox="-108 -108 216 216" role="img" aria-label="Mapa das cidades a até 100 quilômetros de Araçatuba"><circle class="raio" r="40"/>${REGIAO.map(([, , p, x, y]) => `<circle class="cid" cx="${x}" cy="${y}" r="${(1 + Math.sqrt(p) / 62).toFixed(1)}"/>`).join('')}<text class="sede" y="-11">Araçatuba</text>${REGIAO.filter(c => PERTO.includes(c[0])).map(([n, , p, x, y]) => `<text x="${x > 60 ? Math.min(x, 84) : Math.max(x, -78) + (n === 'Buritama' ? 13 : 0)}" y="${ACIMA.includes(n) ? y - 5 : y + 9 + Math.sqrt(p) / 62}">${n}</text>`).join('')}</svg>`;
  const alcance = () => {
    const km = +$('raio').value, dentro = REGIAO.filter(c => c[1] <= km), total = dentro.reduce((s, c) => s + c[2], 0), so = REGIAO[0][2];
    $('mapa').querySelector('.raio').style.r = km + 'px'; $('mapa').querySelectorAll('.cid').forEach((el, i) => el.classList.toggle('dentro', REGIAO[i][1] <= km));
    $('raio').setAttribute('aria-valuetext', km + ' quilômetros');
    $('alcance').innerHTML = `<p class="placar"><b>${milhar(total)}</b><br>pessoas ${km && dentro.length > 1 ? `em ${dentro.length} cidades, a até ${km} km` : 'só em Araçatuba'}</p><p>${dentro.length > 1 ? `É ${num.format(total / so)} vezes a população de Araçatuba.` : 'Arraste para incluir as cidades vizinhas.'}</p>`;
  };
  $('raio').oninput = alcance; alcance();

  /* montador */
  const TIPOS = {
    'Padaria': { cor: '#9a4a12', frase: 'Pão quente de manhã e no fim da tarde', precos: [['Pão francês, quilo', 'R$ 18'], ['Bolo caseiro', 'R$ 35'], ['Café coado', 'R$ 5']], sobre: 'Receitas da família e fornada própria, desde o primeiro dia.', duvida: 'Aceita encomenda? Sim, com um dia de antecedência.', zap: 'Encomendar pelo WhatsApp', desenho: ['M10 34c0-14 40-14 40 0v6H10zM20 26l3 8M30 24v9M40 26l-3 8', 'M14 40h32M18 40V26h24v14M18 31h24M30 26v-8', 'M16 20h24v14a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8zM40 24h7v9h-7'] },
    'Agropecuária': { cor: '#5b5a17', frase: 'Ração, sal mineral e tudo para a lida', precos: [['Ração, saco de 25 kg', 'R$ 75'], ['Sal mineral, 25 kg', 'R$ 95'], ['Botina', 'a partir de R$ 160']], sobre: 'Atendimento de quem conhece o campo e ajuda a escolher o produto certo.', duvida: 'Entregam em sítio e fazenda? Sim, com dia marcado para cada cidade.', zap: 'Consultar entrega', desenho: ['M17 12h26l-4 8c6 8 7 18 4 26H17c-3-8-2-18 4-26zM21 20h18M24 32h12', 'M10 14c4 8 9 9 13 9h14c4 0 9-1 13-9M23 23l3 20h8l3-20M27 37h.1M33 37h.1', 'M22 10h14v20l12 7v8H20z M20 39h28'] },
    'Oficina': { cor: '#1f4f7a', frase: 'Revisão, freio e suspensão', precos: [['Troca de óleo', 'a partir de R$ 150'], ['Alinhamento', 'R$ 90'], ['Diagnóstico', 'R$ 80']], sobre: 'Orçamento explicado item por item antes de começar o serviço.', duvida: 'Quanto tempo leva? A revisão simples fica pronta no mesmo dia.', zap: 'Pedir orçamento', desenho: ['M8 36h44v-8l-8-3-6-9H20l-6 9-6 3zM18 40a4 4 0 1 0 .1 0M42 40a4 4 0 1 0 .1 0', 'M18 42l18-18M34 14a9 9 0 1 0 12 12l-7 1-5-5z', 'M30 16a14 14 0 1 0 .1 0M30 25a5 5 0 1 0 .1 0'] },
    'Salão': { cor: '#8c2456', frase: 'Corte, cor e tratamento com hora marcada', precos: [['Corte', 'R$ 70'], ['Escova', 'R$ 50'], ['Coloração', 'a partir de R$ 180']], sobre: 'Atendimento individual, sem espera e com produtos indicados para cada cabelo.', duvida: 'Preciso marcar? Sim, você escolhe o horário e recebe a confirmação.', zap: 'Marcar horário', desenho: ['M18 14l20 24M42 14L22 38M18 38a5 5 0 1 0 .1 0M42 38a5 5 0 1 0 .1 0', 'M12 16h36v7H12zM16 23v14M22 23v14M28 23v14M34 23v14M40 23v14', 'M30 12a12 15 0 1 0 .1 0M30 42v8'] },
    'Loja de roupas': { cor: '#2f5a3c', frase: 'Peças novas toda semana', precos: [['Camiseta', 'R$ 59'], ['Calça jeans', 'R$ 149'], ['Vestido', 'R$ 129']], sobre: 'Seleção feita à mão, com ajuda para acertar o tamanho.', duvida: 'Posso trocar? Sim, em até 30 dias com a etiqueta.', zap: 'Reservar uma peça', desenho: ['M20 14l-12 8 5 8 5-3v17h24V27l5 3 5-8-12-8c-4 5-16 5-20 0z', 'M20 12h20l3 34h-9l-4-22-4 22h-9z', 'M24 12h12l-2 10 10 24H16l10-24z'] },
  };
  const ITENS = [
    ['horario', 'Horário de funcionamento', 'Está aberto agora?'], ['lugar', 'Endereço e como chegar', 'Onde fica e tem onde estacionar?'], ['precos', 'Produtos e preços', 'Tem o que eu quero e cabe no meu bolso?'], ['fotos', 'Fotos de verdade', 'Como é o produto e o lugar?'],
    ['sobre', 'Quem está por trás', 'Posso confiar nesse negócio?'], ['aval', 'Avaliações de clientes', 'Outras pessoas gostaram?'], ['duvida', 'Perguntas frequentes', 'E se eu precisar trocar, encomendar ou esperar?'], ['zap', 'Botão de contato', 'Como falo com alguém?']];
  let tipo = 'Padaria'; const liga = new Set(['horario', 'fotos', 'zap']);
  $('tipos').innerHTML = Object.keys(TIPOS).map(t => `<button type="button">${t}</button>`).join('');
  $('itens').innerHTML = ITENS.map(([id, nome, q]) => `<label><input type="checkbox" id="item-${id}"${liga.has(id) ? ' checked' : ''}><b>${nome}</b><span>${q}</span></label>`).join('');
  const blocos = { horario: () => '<b>Horário</b>Segunda a sábado, das 8h às 18h', lugar: () => '<b>Como chegar</b>Rua de Exemplo, 100, Araçatuba. Estacionamento na frente.', precos: t => `<b>Produtos e preços</b><div class="precos">${t.precos.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join('')}</div>`,
    fotos: t => `<b>Fotos</b><div class="fotos">${t.desenho.map(d => `<svg viewBox="0 0 60 56" aria-hidden="true"><path d="${d}" fill="none" stroke="${t.cor}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`).join('')}</div>`, sobre: t => `<b>Quem somos</b>${t.sobre}`, aval: () => '<b>Avaliações</b>Aqui entram comentários reais de clientes, com nome e data.', duvida: t => `<b>Perguntas frequentes</b>${t.duvida}`, zap: t => `<span class="zap">${t.zap}</span>` };
  const montar = novo => {
    const t = TIPOS[tipo], p = $('previa'); p.style.setProperty('--cor', t.cor);
    [...$('tipos').children].forEach(b => b.setAttribute('aria-pressed', b.textContent === tipo));
    if (novo || !p.firstChild) p.innerHTML = `<header><i></i><i></i><i></i><span>www.${tipo.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}exemplo.com.br</span></header><div class="topo"><strong>${tipo} Exemplo</strong>${t.frase}</div>`;
    ITENS.forEach(([id], i) => { const el = p.querySelector(`[data-b=${id}]`); if (!liga.has(id)) return el?.remove(); if (el) return;
      const d = document.createElement('div'); d.className = 'bloco'; d.dataset.b = id; d.innerHTML = blocos[id](t);
      const depois = ITENS.slice(i + 1).map(x => p.querySelector(`[data-b=${x[0]}]`)).find(Boolean); p.insertBefore(d, depois || null); });
    const n = liga.size; $('placar').innerHTML = `<b>${n}</b> de ${ITENS.length} dúvidas respondidas ${n === 8 ? 'sem o cliente precisar perguntar' : 'antes do primeiro contato'}`;
  };
  $('tipos').onclick = v => { if (v.target.tagName === 'BUTTON') { tipo = v.target.textContent; montar(true); } };
  $('itens').onchange = v => { const id = v.target.id.slice(5); v.target.checked ? liga.add(id) : liga.delete(id); montar(); };
  montar(true);

  /* simulador */
  const CAMPOS = [['visitas', 'Visitas ao site por mês', 300, 0, 5000, 10], ['contato', 'De cada 100 visitas, quantas chamam você', 5, 0, 100, 1], ['fecha', 'De cada 100 contatos, quantos compram', 30, 0, 100, 1], ['valor', 'Valor médio de cada venda, em reais', 80, 0, 5000, 5]];
  $('campos').innerHTML = CAMPOS.map(([id, nome, v, a, b, s]) => `<div class="campo"><label for="n-${id}">${nome}</label><input type="number" inputmode="decimal" id="n-${id}" min="${a}" max="${b}" step="any" value="${v}"><input type="range" id="r-${id}" aria-label="${nome}" min="${a}" max="${b}" step="${s}" value="${v}"></div>`).join('');
  const conta = () => {
    const [v, c, f, r] = CAMPOS.map(([id, , , a, b]) => Math.max(a, Math.min(b, parseFloat($('n-' + id).value) || 0))), k = v * c / 100, q = k * f / 100;
    $('funil').innerHTML = [['Visitas', num.format(v), 100], ['Contatos', num.format(k), 86], ['Vendas', num.format(q), 72], ['Movimento no mês', (q * r).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }), 100]].map(([n, x, w]) => `<div style="width:${w}%"><span>${n}</span><b>${x}</b></div>`).join('');
  };
  $('campos').oninput = v => { const [t, id] = [v.target.id[0], v.target.id.slice(2)]; $((t === 'n' ? 'r-' : 'n-') + id).value = v.target.value; conta(); };
  conta();
}
