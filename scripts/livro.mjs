// Desenha um caderno (capa + páginas) e folheia como livro.
// Não usa nada do Foundry, então dá para testar fora dele.
//
// dados = { titulo, capa: {titulo, subtitulo, marca, cor, imagem, tira, estilo, papel, letra}, paginas: [pagina] }
// pagina = { id, nome, html, podeEscrever,
//   dados: {tipo, titulo, cabeca, rende, rabiscos, mesa, desenho, marcas, tracos, selos} }

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const lista = v => [].concat(v ?? []).filter(Boolean);
const DESENHOS = ['trigo', 'colher', 'cabra', 'tacho', 'peixe', 'pimenta'];

// Jeitos de escrever. f = ajuste de tamanho, porque cada letra tem um corpo diferente.
export const LETRAS = {
  caveat: { nome: 'Ligeira', fonte: 'Caveat', f: 1 },
  kalam: { nome: 'Firme', fonte: 'Kalam', f: 0.8 },
  dancing: { nome: 'Caprichada', fonte: 'Dancing Script', f: 0.88 },
  reenie: { nome: 'Garrancho', fonte: 'Reenie Beanie', f: 1.08 },
  apple: { nome: 'Enrolada', fonte: 'Homemade Apple', f: 0.68 },
  aurore: { nome: 'Fina', fonte: 'La Belle Aurore', f: 0.9 },
  fell: { nome: 'De escriba', fonte: 'IM Fell English', f: 0.8 },
  forma: { nome: 'De forma', fonte: 'Patrick Hand', f: 0.8 },
  gotica: { nome: 'Gótica', fonte: 'UnifrakturMaguntia', f: 0.82 },
};
// Para os títulos vale a letra "clássica" (de livro impresso, com capitular gótica) ou qualquer uma das de cima.
export const LETRAS_TITULO = { classica: { nome: 'Clássica, de livro', fonte: 'IM Fell English', f: 1 }, ...LETRAS };
// Tintas, da mais comum à mais rara. Preta é a de todo dia; as outras custam caro no mundo do jogo.
export const TINTAS = {
  preta: { nome: 'Preta', nota: 'fuligem e goma, a de todo dia' },
  lapis: { nome: 'Lápis', nota: 'grafite, some com o tempo' },
  sepia: { nome: 'Sépia', nota: 'tinta de lula, barata nos portos' },
  verde: { nome: 'Verde', nota: 'verdete de cobre, come o papel' },
  vermelha: { nome: 'Vermelha', nota: 'cinábrio, cara' },
  azul: { nome: 'Azul', nota: 'lápis-lazúli moído, caríssima' },
  roxa: { nome: 'Púrpura', nota: 'de caramujo do mar, coisa de nobre' },
  dourada: { nome: 'Dourada', nota: 'pó de ouro, rara' },
  prateada: { nome: 'Prateada', nota: 'pó de prata, rara' },
};
// Tipos de livro. cor = cor padrão do estilo; o ícone do item fica em assets/livros/<estilo>.svg
export const ESTILOS = {
  couro: { nome: 'Couro marrom', cor: '#643f24' },
  preto: { nome: 'Couro preto', cor: '#221d1a' },
  encadernado: { nome: 'Encadernado de pano', cor: '#2f4a3a' },
  grimorio: { nome: 'Grimório', cor: '#2a1b33' },
  tomo: { nome: 'Tomo vermelho', cor: '#6b1f1a' },
  caderneta: { nome: 'Caderneta de viagem', cor: '#8a6a45' },
  diario: { nome: 'Diário com fecho', cor: '#284060' },
};
export const PAPEIS = {
  pergaminho: 'Pergaminho velho', creme: 'Papel creme', pautado: 'Pautado',
  quadriculado: 'Quadriculado', escuro: 'Papel escuro',
};
export const SELOS = ['estrela', 'coracao', 'caveira', 'seta', 'flor', 'lua', 'sol', 'olho', 'xis', 'circulo',
  'espada', 'chave', 'moeda', 'gota', 'folha', 'coroa', 'frasco', 'mao', ...DESENHOS];

const chave = (obj, k, padrao) => (Object.hasOwn(obj, k) ? k : padrao);
const num = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));

// Desenhos à mão e símbolos carimbados por cima da página. Medidas em mm (página 148 × 210).
export function livreHTML(d = {}) {
  const tracos = lista(d.tracos).filter(t => /^[ML0-9.\s-]+$/.test(t.d || '')).map(t =>
    `<path class="tinta-${chave(TINTAS, t.t, 'preta')}" d="${t.d}"/>`);
  const selos = lista(d.selos).filter(s => SELOS.includes(s.s)).map(s => {
    const x = num(s.x, 0, 148), y = num(s.y, 0, 210), tam = num(s.tam || 12, 3, 60), g = num(s.g, -180, 180);
    const t = chave(TINTAS, s.t, 'preta');
    return `<use class="tinta-${t}" href="#${s.s}" x="${x - tam / 2}" y="${y - tam / 2}" width="${tam}" height="${tam}"
      transform="rotate(${g} ${x} ${y})" data-s="${s.s}" data-x="${x}" data-y="${y}" data-tam="${tam}" data-g="${g}" data-t="${t}"/>`;
  });
  return `<svg class="livre" viewBox="0 0 148 210" preserveAspectRatio="none"><g class="tracos" filter="url(#pena-fina)">${tracos.join('')}</g>${selos.join('')}</svg>`;
}

// Manchas mudam de página para página, mas a mesma página fica sempre igual.
function manchas(semente, marcas) {
  let x = [...String(semente)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 233280, 7);
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const pct = (a, b) => `${Math.round(a + r() * (b - a))}%`;
  const v = {
    '--cha': r() < 0.45 ? 1 : 0, '--cha-x': pct(15, 85), '--cha-y': pct(10, 90),
    '--g1x': pct(5, 95), '--g1y': pct(5, 95), '--g2x': pct(5, 95), '--g2y': pct(5, 95),
    '--gord': (0.4 + r() * 0.8).toFixed(2),
    '--mx': `${-Math.round(r() * 600)}px`, '--my': `${-Math.round(r() * 800)}px`,
  };
  let extra = r() < 0.4
    ? `<svg class="borrao" style="left:${Math.round(10 + r() * 110)}mm;top:${r() < 0.5 ? 3 : 201}mm;transform:rotate(${Math.round(r() * 360)}deg)"><use href="#borrao"/></svg>`
    : '';
  for (const m of marcas) {
    if (m === 'queimado') extra += `<div class="queimado canto-${Math.floor(r() * 4)}"></div>`;
    else if (m === 'rabisco') extra += `<svg class="teste-pena" style="left:${Math.round(15 + r() * 70)}mm;top:${r() < 0.5 ? 4 : 199}mm"><use href="#teste-pena"/></svg>`;
    else if (m === 'dedo' || m === 'dedo-vermelho') extra += `<svg class="digital ${m === 'dedo-vermelho' ? 'vermelha' : ''}" style="left:${Math.round(8 + r() * 110)}mm;top:${Math.round(r() < 0.5 ? 8 + r() * 20 : 160 + r() * 30)}mm;transform:rotate(${Math.round(r() * 360)}deg)"><use href="#dedo"/></svg>`;
  }
  return { estilo: Object.entries(v).map(([k, val]) => `${k}:${val}`).join(';'), extra };
}

export function capaHTML(capa = {}, nomePadrao = '') {
  const titulo = capa.titulo || nomePadrao || 'Caderno';
  const estilo = chave(ESTILOS, capa.estilo, 'couro');
  const cor = /^#[0-9a-f]{3,8}$/i.test(capa.cor || '') ? capa.cor : ESTILOS[estilo].cor;
  return `<section class="pagina capa estilo-${estilo}" data-pagina="capa" style="--couro:${cor}">
  <div class="cantos"></div>
  ${capa.imagem ? `<img class="capa-imagem" src="${esc(capa.imagem)}" alt="">` : ''}
  <div class="moldura">
    <div class="titulo-capa">${esc(titulo)}</div>
    ${capa.subtitulo ? `<div class="subtitulo-capa">${esc(capa.subtitulo)}</div>` : ''}
  </div>
  ${capa.marca ? `<div class="marca">${esc(capa.marca)}</div>` : ''}
  ${capa.tira === false ? '' : `<div class="tira"><div class="botao"></div></div>
  <svg class="cordao" viewBox="0 0 40 80"><path d="M8 4 C 2 20, 18 30, 10 48 S 20 70, 14 78"/></svg>`}
</section>`;
}

const capitular = t => `<span class="capitular">${esc(t[0])}</span>${esc(t.slice(1))}`;

// padrao: { letra, letraTitulo, tintaTitulo } do caderno; a página pode trocar os do título.
export function paginaHTML(p, padrao = {}) {
  const d = p.dados || {};
  const letra = chave(LETRAS, padrao.letra, 'caveat');
  const lt = chave(LETRAS_TITULO, d.letraTitulo || padrao.letraTitulo, 'classica');
  const tt = chave(TINTAS, d.tintaTitulo || padrao.tintaTitulo, 'preta');
  const { estilo, extra } = manchas(p.id, lista(d.marcas));
  const titulo = d.titulo !== undefined ? d.titulo : p.nome;
  const margem = [
    ...lista(d.rabiscos).map(t => `<div class="rabisco">${t}</div>`),
    ...lista(d.mesa).map(t => `<div class="mesa">${t}</div>`),
    ...lista(d.desenho).filter(n => DESENHOS.includes(n)).map(n => `<svg class="desenho ${n}"><use href="#${n}"/></svg>`),
  ].join('');
  const ferramentas = p.podeEscrever ? `<div class="ferramentas">
    <button type="button" data-action="escrever" data-page-id="${esc(p.id)}" title="Escrever nesta página"><i class="fa-solid fa-feather-pointed"></i></button>
    <button type="button" data-action="arrancar" data-page-id="${esc(p.id)}" title="Arrancar esta página"><i class="fa-solid fa-trash"></i></button>
  </div>` : '';
  return `<section class="pagina papel letra-${letra} tl-${lt} tt-${tt} ${esc(d.tipo || 'anotacao')}" data-pagina="${esc(p.id)}" style="${estilo}">
  ${d.cabeca ? `<div class="cabeca">${esc(d.cabeca)}</div>` : ''}
  ${titulo ? `<h1>${capitular(titulo)}</h1>` : ''}
  ${d.rende ? `<p class="rende">${d.rende}</p>` : ''}
  <div class="miolo">
    <div class="corpo">${p.html || ''}</div>
    ${margem ? `<aside class="margem">${margem}</aside>` : ''}
  </div>
  ${extra}
  ${livreHTML(d)}
  ${ferramentas}
</section>`;
}

// Monta o livro dentro de `raiz`. Devolve { destruir, paginaAtual, escrever }.
// opcoes: { inicio: id da página para abrir, desenhos: texto do SVG com os símbolos, podeCriar, aoMudar(id) }
export function montarLivro(raiz, dados, opcoes = {}) {
  const doc = raiz.ownerDocument;
  const win = doc.defaultView;
  const el = (tag, classe) => Object.assign(doc.createElement(tag), { className: classe });

  const capaDados = dados.capa || {};
  raiz.classList.add('livro-raiz');
  // a cor da capa vale também para a contracapa, a guarda e a lombada
  const cor = /^#[0-9a-f]{3,8}$/i.test(capaDados.cor || '') ? capaDados.cor : ESTILOS[chave(ESTILOS, capaDados.estilo, 'couro')].cor;
  raiz.style.setProperty('--couro', cor);
  raiz.tabIndex = 0;
  for (const k of Object.keys(PAPEIS)) raiz.classList.remove(`papel-${k}`);
  raiz.classList.add(`papel-${chave(PAPEIS, capaDados.papel, 'pergaminho')}`);
  const padrao = { letra: capaDados.letra, letraTitulo: capaDados.letraTitulo, tintaTitulo: capaDados.tintaTitulo };
  raiz.innerHTML = `${opcoes.desenhos || ''}<div class="fonte-paginas" hidden>
    ${capaHTML(capaDados, dados.titulo)}${dados.paginas.map(p => paginaHTML(p, padrao)).join('')}</div>`;
  const todas = [...raiz.querySelectorAll('.fonte-paginas > .pagina')];
  const capa = todas[0];

  // Miolo: verso da capa + páginas (sempre par) + verso da contracapa.
  const miolo = todas.slice(1);
  miolo.unshift(el('section', 'pagina guarda'));
  const branca = () => el('section', 'pagina papel');
  if (!dados.paginas.length) {
    const aviso = branca();
    aviso.innerHTML = '<div class="corpo pagina-vazia">Caderno novo. Nenhuma página escrita ainda.</div>';
    miolo.push(aviso, branca());
  } else if (miolo.length % 2 === 0) miolo.push(branca());
  miolo.push(el('section', 'pagina guarda'));
  const abertas = [[null, capa]];
  for (let i = 0; i < miolo.length; i += 2) abertas.push([miolo[i], miolo[i + 1]]);
  abertas.push([el('section', `pagina capa contracapa estilo-${chave(ESTILOS, capaDados.estilo, 'couro')}`), null]);

  const numero = p => todas.indexOf(p);   // capa = 0, primeira página = 1
  const abertaDe = id => abertas.findIndex(a => a.some(p => p && p.dataset.pagina === id));

  const mesa = el('div', 'mesa-livro');
  const livro = el('div', 'livro-aberto');
  const esq = el('div', 'lado esq');
  const dir = el('div', 'lado dir');
  livro.append(esq, dir);
  const nav = el('nav', 'controles-livro');
  const botao = (texto, titulo) => Object.assign(el('button', ''), { type: 'button', textContent: texto, title: titulo });
  const ant = botao('‹', 'Voltar (seta para a esquerda)');
  const prox = botao('›', 'Folhear (seta para a direita)');
  const contador = el('span', 'contador');
  const sumario = Object.assign(el('select', ''), { title: 'Ir para a página' });
  sumario.innerHTML = todas.map((p, i) => {
    const t = (p.querySelector('h1, .titulo-capa') || {}).textContent || `Página ${i}`;
    return `<option value="${esc(p.dataset.pagina)}">${i ? `${i}. ` : ''}${esc(t)}</option>`;
  }).join('');
  nav.append(ant, contador, sumario, prox);
  if (opcoes.podeCriar) {
    const nova = botao('+ página', 'Escrever uma página nova');
    nova.className = 'nova-pagina';
    nova.dataset.action = 'novaPagina';
    nav.append(nova);
  }
  mesa.append(livro, nav);
  raiz.append(mesa);

  const por = (lado, pagina) => lado.replaceChildren(...(pagina ? [pagina] : []));
  const marcarFechado = ([e, d]) => {
    livro.classList.toggle('fechado-frente', !e);
    livro.classList.toggle('fechado-tras', !d);
  };
  let atual = 0;
  let ocupado = false;
  let escrevendo = false;   // com a pena na mão o livro não folheia
  let rodape = nav;

  function controles() {
    const [e, d] = abertas[atual];
    const nums = [e, d].map(numero).filter(n => n > 0);
    contador.textContent = nums.length === 2 ? `páginas ${nums[0]} e ${nums[1]}`
      : nums.length ? `página ${nums[0]}` : atual === 0 ? 'capa' : atual === abertas.length - 1 ? 'contracapa' : '';
    const visivel = [d, e].find(p => p && p.dataset.pagina);
    if (visivel) sumario.value = visivel.dataset.pagina;
    ant.disabled = atual === 0;
    prox.disabled = atual === abertas.length - 1;
    if (opcoes.aoMudar && visivel) opcoes.aoMudar(visivel.dataset.pagina);
  }

  function mostrar(n) {
    atual = n;
    por(esq, abertas[n][0]);
    por(dir, abertas[n][1]);
    marcarFechado(abertas[n]);
    controles();
  }

  function virar(n) {
    if (escrevendo || ocupado || n === atual || n < 0 || n >= abertas.length) return;
    ocupado = true;
    const frente = n > atual;
    const [ae, ad] = abertas[atual];
    const [be, bd] = abertas[n];
    const folha = el('div', `folha-virando ${frente ? 'pra-esq' : 'pra-dir'}`);
    const face = (classe, pagina) => {
      const f = el('div', `face ${classe}`);
      if (pagina) f.append(pagina.cloneNode(true));
      const s = el('div', 'sombra');
      f.append(s);
      return [f, s];
    };
    const [fa, sa] = face('frente', frente ? ad : ae);
    const [fb, sb] = face('verso', frente ? be : bd);
    folha.append(fa, fb);
    if (frente) por(dir, bd); else por(esq, be);
    const sombraBaixo = el('div', 'sombra-baixo');
    sombraBaixo.style.background = `linear-gradient(${frente ? 90 : 270}deg, rgba(20,10,2,.5), rgba(20,10,2,.12) 55%, transparent)`;
    (frente ? dir : esq).append(sombraBaixo);
    livro.append(folha);
    marcarFechado(abertas[n]);

    const tempo = 1200;
    const giro = frente ? -180 : 180;
    const anim = folha.animate([
      { transform: 'rotateY(0deg)' },
      { transform: `rotateY(${giro * 0.25}deg) translateZ(6px)`, offset: 0.25 },
      { transform: `rotateY(${giro * 0.5}deg) translateZ(18px)`, offset: 0.5 },
      { transform: `rotateY(${giro * 0.75}deg) translateZ(6px)`, offset: 0.75 },
      { transform: `rotateY(${giro}deg)` },
    ], { duration: tempo, easing: 'cubic-bezier(.45, .05, .3, 1)' });
    sa.animate([{ opacity: 0 }, { opacity: 0.9 }], { duration: tempo / 2, easing: 'ease-in', fill: 'forwards' });
    sb.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: tempo / 2, delay: tempo / 2, easing: 'ease-out', fill: 'both' });
    sombraBaixo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: tempo, easing: 'ease-in', fill: 'forwards' });
    anim.onfinish = () => {
      folha.remove();
      sombraBaixo.remove();
      mostrar(n);
      ocupado = false;
    };
  }

  const proxima = () => virar(atual + 1);
  const anterior = () => virar(atual - 1);
  ant.onclick = anterior;
  prox.onclick = proxima;
  // clicar na página folheia, menos em botões, links e campos
  const clique = acao => e => { if (!escrevendo && !e.target.closest('button, a, input, select, textarea, [data-action]')) acao(); };
  esq.onclick = clique(anterior);
  dir.onclick = clique(proxima);
  sumario.onchange = () => virar(abertaDe(sumario.value));
  // setas só quando o caderno está em foco (no Foundry as setas também movem tokens)
  raiz.addEventListener('keydown', e => {
    if (e.target.tagName === 'SELECT' || e.target.isContentEditable) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { proxima(); e.preventDefault(); e.stopPropagation(); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { anterior(); e.preventDefault(); e.stopPropagation(); }
  });
  raiz.addEventListener('pointerdown', () => raiz.focus({ preventScroll: true }));

  const inicio = opcoes.inicio ? abertaDe(opcoes.inicio) : -1;
  mostrar(inicio >= 0 ? inicio : 0);

  // livro do tamanho da janela
  function ajustar() {
    if (!raiz.clientWidth) return;
    const z = Math.min((raiz.clientWidth - 30) / (livro.offsetWidth + 50),
      (raiz.clientHeight - 20) / (livro.offsetHeight + rodape.offsetHeight + 60));
    mesa.style.zoom = Math.max(z, 0.2);
  }
  const observador = new win.ResizeObserver(ajustar);
  observador.observe(raiz);
  ajustar();

  return {
    destruir: () => observador.disconnect(),
    // Abre na página e trava o folhear. `barra` vai no lugar dos botões. Devolve o elemento da página.
    escrever(id, barra) {
      const n = abertaDe(id);
      if (n < 0) return null;
      mostrar(n);
      escrevendo = true;
      livro.classList.add('escrevendo');
      nav.style.display = 'none';
      mesa.append(barra);
      rodape = barra;
      observador.observe(barra);   // a barra cresce quando ganha os botões
      ajustar();
      return todas.find(p => p.dataset.pagina === id);
    },
    paginaAtual: () => ([abertas[atual][1], abertas[atual][0]].find(p => p && p.dataset.pagina) || {}).dataset?.pagina,
  };
}
