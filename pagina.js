/* Monta os textos a partir de conteudo.js e cuida do menu. */
{
  const $ = id => document.getElementById(id);
  const e = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
  const ex = i => i.exemplo ? '<span class="ex">Exemplo</span>' : '';
  const C = CONTEUDO;

  $('lista-projetos').innerHTML = C.projetos.map(p => `<div class="etapa"><article class="placa">${ex(p)}<h3>${e(p.nome)}</h3>
    <dl><div><dt>Problema</dt><dd>${e(p.problema)}</dd></div><div><dt>O que foi feito</dt><dd>${e(p.feito)}</dd></div><div><dt>Resultado</dt><dd>${e(p.resultado)}</dd></div></dl></article></div>`).join('');
  $('lista-linguagens').innerHTML = C.linguagens.map(l => `<li><div>${ex(l)}<h3>${e(l.nome)}</h3></div><p>${e(l.texto)}</p></li>`).join('');
  $('lista-trajetoria').innerHTML = C.trajetoria.map(l => `<div class="etapa"><article class="placa">${ex(l)}<h3>${e(l.nome)}</h3><p>${e(l.texto)}</p></article></div>`).join('');
  $('lista-contato').innerHTML = C.contato.map(l => `<li><b>${e(l.nome)}</b><span>${ex(l)}${/^(https:|mailto:)/.test(l.link) ? `<a href="${e(l.link)}">${e(l.texto)}</a>` : e(l.texto)}</span></li>`).join('');

  const lista = $('topicos'), links = [...lista.querySelectorAll('a')], marca = lista.querySelector('.marca');
  const alvos = links.map(a => document.querySelector(a.hash)), barra = document.querySelector('.andamento');
  let atual = null;
  const menu = () => {
    const meio = innerHeight * .55, total = document.documentElement.scrollHeight - innerHeight;
    barra.style.transform = `scaleX(${total > 0 ? scrollY / total : 0})`;
    let i = -1;
    alvos.forEach((s, n) => { if (s.getBoundingClientRect().top < meio) i = n; });
    if (i === atual) return;
    atual = i;
    links.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const a = links[i];
    marca.style.transform = a ? `translateX(${a.offsetLeft + 12}px) scaleX(${a.offsetWidth - 24})` : 'scaleX(0)';
    if (a) lista.scrollTo({ left: a.offsetLeft - lista.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
  };
  addEventListener('scroll', menu, { passive: true });
  addEventListener('resize', () => { atual = null; menu(); });
  document.fonts?.ready.then(() => { atual = null; menu(); });
  menu();
}
