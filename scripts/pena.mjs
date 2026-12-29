// Escrever direto na página, como num caderno de papel.
// - O que já estava escrito não some: apagar risca por cima (<del>).
// - O que se escreve agora (tinta fresca) pode ser apagado de verdade, até guardar.
// - Corrigir: risca o trecho e abre um espaço para escrever por cima (<ins>).
// - Notas na margem, a pena ou a lápis.
// - Desenho à mão e símbolos carimbados por cima da página.
// Não usa nada do Foundry.

import { LETRAS, LETRAS_TITULO, TINTAS, SELOS } from './livro.mjs';

const ZW = '\u200b';            // marca invisível para o cursor caber dentro de um trecho novo
const FRESCA = 'tinta-fresca';  // trecho escrito nesta sessão
const BLOCOS = 'p, li, h2, h3, blockquote, div';

// pagina: elemento .pagina já no livro.
// op: { barra: elemento para os botões, letraPadrao, tituloPadrao: {letraTitulo, tintaTitulo}, aoGuardar(dados), aoDesistir() }
// Devolve { coletar } (útil para testes).
export function comecarEscrita(pagina, op) {
  const doc = pagina.ownerDocument;
  const win = doc.defaultView;
  const el = (tag, classe, texto) => {
    const e = doc.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  };
  const elemento = no => (no.nodeType === 3 ? no.parentElement : no);
  const letraPadrao = op.letraPadrao || 'caveat';
  let letra = letraPadrao;
  let tinta = 'preta';
  let modo = 'texto';            // texto | desenho | selo
  let selo = '';
  let ultimo = null;             // última seleção dentro da página (os botões roubam o foco)
  const feitosAgora = [];        // traços e símbolos desta sessão, para desfazer

  pagina.classList.add('escrevendo');

  // ----- título e cabeçalho: texto simples, pode reescrever -----
  let cabeca = pagina.querySelector('.cabeca');
  if (!cabeca) { cabeca = el('div', 'cabeca'); pagina.prepend(cabeca); }
  let h1 = pagina.querySelector('h1');
  if (!h1) { h1 = el('h1'); cabeca.after(h1); }
  h1.textContent = h1.textContent;   // tira a letra capitular enquanto escreve
  // Com o cursor no título, Letra e Tinta mudam o título (letra e cor dele ficam guardadas na página).
  let noTitulo = false;
  const tituloPadrao = op.tituloPadrao || {};
  const classeDe = prefixo => [...pagina.classList].find(c => c.startsWith(prefixo))?.slice(prefixo.length);
  h1.addEventListener('focus', () => { noTitulo = true; campo('letra').value = classeDe('tl-'); campo('tinta').value = classeDe('tt-'); });
  h1.addEventListener('blur', () => { setTimeout(() => { if (doc.activeElement !== h1 && !barra.contains(doc.activeElement)) noTitulo = false; }); });
  function mudarTitulo(prefixo, valor) {
    pagina.classList.remove(`${prefixo}${classeDe(prefixo)}`);
    pagina.classList.add(`${prefixo}${valor}`);
  }
  for (const [e, dica] of [[cabeca, 'cabeçalho'], [h1, 'Título']]) {
    e.contentEditable = 'plaintext-only';
    e.dataset.dica = dica;
    e.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') ev.preventDefault(); });
  }

  // ----- corpo e margem: escrita com rasura -----
  const miolo = pagina.querySelector('.miolo');
  const corpo = miolo.querySelector('.corpo');
  let margem = miolo.querySelector('.margem');
  if (!margem) { margem = el('aside', 'margem'); miolo.append(margem); }
  prepararTexto(corpo);
  if (!corpo.textContent.trim() && !corpo.querySelector('img')) corpo.innerHTML = '<p><br></p>';
  [corpo, ...margem.querySelectorAll('.rabisco, .mesa')].forEach(tornarEditavel);

  // Quebras de linha do HTML guardado viram espaço (com white-space: pre-wrap elas apareceriam).
  function prepararTexto(raiz) {
    const w = doc.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const nos = [];
    for (let n; (n = w.nextNode());) nos.push(n);
    for (const n of nos) {
      if (!n.data.trim() && n.data.includes('\n') && !n.parentElement.closest('p, li, h2, h3, span, em, strong, del, ins, mark, small')) n.remove();
      else n.data = n.data.replace(/\s*\n\s*/g, ' ');
    }
  }

  function tornarEditavel(ed) {
    ed.contentEditable = 'true';
    ed.spellcheck = false;
    prepararTexto(ed);
    ed.addEventListener('keydown', aoTeclar);
    ed.addEventListener('beforeinput', aoEscrever);
    ed.addEventListener('input', conferirEspaco);
  }

  const estiloAtual = () => `${letra}|${tinta}`;
  const classesEstilo = () => [FRESCA, letra !== letraPadrao && `letra-${letra}`, tinta !== 'preta' && `tinta-${tinta}`].filter(Boolean).join(' ');
  const editavelDe = no => elemento(no)?.closest('[contenteditable="true"]');

  function cursor(no, pos) {
    const r = doc.createRange();
    r.setStart(no, pos);
    r.collapse(true);
    const sel = win.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  // Nó logo depois do cursor (pula texto vazio).
  function noDepois(r) {
    const c = r.startContainer;
    let n;
    if (c.nodeType === 3) {
      if (r.startOffset < c.length) return null;
      n = c.nextSibling;
    } else n = c.childNodes[r.startOffset];
    while (n && n.nodeType === 3 && !n.data.replaceAll(ZW, '')) n = n.nextSibling;
    return n;
  }

  // Põe o cursor dentro de um trecho de tinta fresca com a letra e a tinta escolhidas.
  function garantirFresca(tag = 'span') {
    const sel = win.getSelection();
    if (!sel.rangeCount) return null;
    let r = sel.getRangeAt(0);
    if (!editavelDe(r.startContainer)) return null;
    if (!r.collapsed) {
      riscar(r, false);
      r = sel.getRangeAt(0);
    }
    const dentroRasura = elemento(r.startContainer).closest('del');
    if (dentroRasura && editavelDe(dentroRasura)) {
      r = doc.createRange();
      r.setStartAfter(dentroRasura);
      r.collapse(true);
    }
    const atual = elemento(r.startContainer).closest(`.${FRESCA}`);
    if (tag === 'span' && atual && editavelDe(atual) && atual.dataset.estilo === estiloAtual()) return atual;
    if (atual && editavelDe(atual)) {
      // trocou de letra ou tinta no meio de um trecho novo: divide o trecho no cursor
      const resto = doc.createRange();
      resto.setStart(r.startContainer, r.startOffset);
      resto.setEndAfter(atual);
      atual.after(resto.extractContents());
      r = doc.createRange();
      r.setStartAfter(atual);
      r.collapse(true);
    }
    // escrever depois do que acabou de riscar, não antes
    for (let n = noDepois(r); n && n.nodeName === 'DEL'; n = noDepois(r)) {
      r.setStartAfter(n);
      r.collapse(true);
    }
    const novo = el(tag, classesEstilo(), ZW);
    novo.dataset.estilo = estiloAtual();
    r.insertNode(novo);
    cursor(novo.firstChild, 1);
    return novo;
  }

  function inserir(texto) {
    garantirFresca();
    const r = win.getSelection().getRangeAt(0);
    const n = r.startContainer;
    if (n.nodeType === 3) {
      n.insertData(r.startOffset, texto);
      cursor(n, r.startOffset + texto.length);
    } else {
      const t = doc.createTextNode(texto);
      r.insertNode(t);
      cursor(t, texto.length);
    }
  }

  // Pedaços de texto dentro do intervalo: [{no, ini, fim}]
  function pedacos(r) {
    const base = r.commonAncestorContainer;
    const nos = [];
    if (base.nodeType === 3) nos.push(base);
    else {
      const w = doc.createTreeWalker(base, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (r.intersectsNode(n)) nos.push(n);
    }
    return nos.map(no => ({
      no,
      ini: no === r.startContainer ? r.startOffset : 0,
      fim: no === r.endContainer ? r.endOffset : no.length,
    })).filter(p => p.fim > p.ini);
  }

  // Envolve cada pedaço do intervalo numa tag (del, mark). Devolve os nós de texto envolvidos.
  function envolver(r, tag, pular) {
    const feitos = [];
    for (const p of pedacos(r).reverse()) {
      if (elemento(p.no).closest(pular)) continue;
      if (!p.no.data.slice(p.ini, p.fim).replaceAll(ZW, '')) continue;
      const meio = p.ini ? p.no.splitText(p.ini) : p.no;
      if (p.fim - p.ini < meio.length) meio.splitText(p.fim - p.ini);
      const e = el(tag);
      meio.before(e);
      e.append(meio);
      feitos.unshift(meio);
    }
    return feitos;
  }

  // Junta rasuras vizinhas num risco só.
  function juntarRasuras(raiz) {
    for (const d of [...raiz.querySelectorAll('del')]) {
      if (!d.isConnected) continue;
      let n = d.nextSibling;
      while (n && n.nodeType === 3 && !n.data.replaceAll(ZW, '')) n = n.nextSibling;
      while (n && n.nodeName === 'DEL') {
        const prox = n.nextSibling;
        d.append(...n.childNodes);
        n.remove();
        n = prox;
        while (n && n.nodeType === 3 && !n.data.replaceAll(ZW, '')) n = n.nextSibling;
      }
    }
  }

  // Apagar: tinta fresca some, o resto ganha um risco por cima.
  function riscar(r, paraTras) {
    const ed = editavelDe(r.commonAncestorContainer) || editavelDe(r.startContainer);
    let cedo = null;   // posição para o cursor indo para trás
    let tarde = null;  // indo para frente
    for (const p of pedacos(r).reverse()) {
      const pai = elemento(p.no);
      if (pai.closest('del')) continue;
      let pos;
      if (pai.closest(`.${FRESCA}`)) {
        p.no.deleteData(p.ini, p.fim - p.ini);
        pos = { no: p.no, em: p.ini };
      } else {
        const [meio] = envolver(rangeDe(p), 'del', 'del');
        if (!meio) continue;
        pos = { riscado: meio };
      }
      tarde ??= pos;
      cedo = pos;
    }
    if (ed) juntarRasuras(ed);
    const alvo = paraTras ? cedo : tarde;
    const sel = win.getSelection();
    const nr = doc.createRange();
    if (!alvo) {
      if (paraTras) nr.setStart(r.startContainer, r.startOffset);
      else nr.setStart(r.endContainer, r.endOffset);
    } else if (alvo.riscado) {
      const d = alvo.riscado.parentElement.closest('del');
      if (paraTras) nr.setStartBefore(d); else nr.setStartAfter(d);
    } else nr.setStart(alvo.no, Math.min(alvo.em, alvo.no.length));
    nr.collapse(true);
    sel.removeAllRanges();
    sel.addRange(nr);
  }

  function rangeDe(p) {
    const r = doc.createRange();
    r.setStart(p.no, p.ini);
    r.setEnd(p.no, p.fim);
    return r;
  }

  // Linha nova em branco (ou só com tinta fresca) pode sumir de verdade.
  function soFresco(r) {
    const bloco = elemento(r.endContainer).closest(BLOCOS);
    if (!bloco || !editavelDe(bloco) || bloco.matches('[contenteditable]')) return false;
    const w = doc.createTreeWalker(bloco, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (n.data.replaceAll(ZW, '').trim() && !n.parentElement.closest(`.${FRESCA}`)) return false;
    return true;
  }

  function aoTeclar(e) {
    e.stopPropagation();   // o Foundry não pega as teclas
    const atalho = (e.ctrlKey || e.metaKey) && !e.getModifierState('AltGraph');
    if (atalho) {
      if (/^[zy]$/i.test(e.key)) e.preventDefault();   // papel não tem desfazer
      return;
    }
    // acento (tecla morta) e IME escrevem sem passar pelo beforeinput cancelável
    if (e.key === 'Dead' || e.key === 'Process') garantirFresca();
  }

  function aoEscrever(e) {
    const t = e.inputType;
    if (t.startsWith('history') || t === 'insertFromDrop' || t === 'deleteByDrag' || t === 'insertReplacementText') {
      e.preventDefault();
      return;
    }
    if (t.startsWith('delete')) {
      const alvos = e.getTargetRanges();
      if (!alvos.length) return;
      const r = doc.createRange();
      r.setStart(alvos[0].startContainer, alvos[0].startOffset);
      r.setEnd(alvos.at(-1).endContainer, alvos.at(-1).endOffset);
      if (!pedacos(r).some(p => p.no.data.slice(p.ini, p.fim).replaceAll(ZW, '')) && soFresco(r)) return;
      e.preventDefault();
      riscar(r, !t.endsWith('Forward'));
      return;
    }
    if (t === 'insertParagraph' || t === 'insertLineBreak') {
      const sel = win.getSelection();
      if (sel.rangeCount && !sel.getRangeAt(0).collapsed) e.preventDefault();
      return;
    }
    if (t === 'insertText') {
      e.preventDefault();
      inserir(e.data || '');
      return;
    }
    if (t === 'insertFromPaste') {
      e.preventDefault();
      inserir((e.dataTransfer?.getData('text/plain') || '').replace(/\s*\n\s*/g, ' '));
      return;
    }
    if (t === 'insertCompositionText') return;   // acento: deixa o navegador
    if (t.startsWith('format')) return;         // negrito e itálico do teclado
    e.preventDefault();
  }

  // ----- barra de ferramentas -----
  const opcoes = (obj, atual) => Object.entries(obj).map(([k, v]) =>
    `<option value="${k}" ${k === atual ? 'selected' : ''}>${typeof v === 'string' ? v : v.nota ? `${v.nome} (${v.nota})` : v.nome}</option>`).join('');
  const barra = op.barra;
  barra.className = 'barra-pena';
  barra.innerHTML = `
    <label>Letra <select name="letra">${opcoes(LETRAS_TITULO, letra)}</select></label>
    <label>Tinta <select name="tinta">${opcoes(TINTAS, tinta)}</select></label>
    <span class="grupo">
      <button type="button" data-f="riscar" title="Risca o trecho marcado">Riscar</button>
      <button type="button" data-f="corrigir" title="Risca o trecho marcado e escreve a correção por cima">Corrigir</button>
      <button type="button" data-f="circular" title="Faz um círculo em volta do trecho marcado">Circular</button>
    </span>
    <span class="grupo">
      <button type="button" data-f="nota" title="Escreve no canto da página">Nota no canto</button>
      <button type="button" data-f="lapis" title="Nota a lápis, para regras e lembretes">Nota a lápis</button>
    </span>
    <span class="grupo">
      <select name="selo" title="Carimba um símbolo: escolha e clique na página">
        <option value="">Símbolo…</option>${SELOS.map(s => `<option value="${s}">${s}</option>`).join('')}
      </select>
      <button type="button" data-f="desenhar" title="Rabiscar à mão livre na página">Desenhar</button>
      <button type="button" data-f="desfazer" title="Tira o último desenho ou símbolo feito agora">Desfazer desenho</button>
    </span>
    <span class="aviso"></span>
    <span class="grupo">
      <button type="button" data-f="guardar" class="principal">Guardar</button>
      <button type="button" data-f="desistir">Desistir</button>
    </span>`;
  const campo = n => barra.querySelector(`[name="${n}"]`);
  const aviso = barra.querySelector('.aviso');
  const botaoDesenhar = barra.querySelector('[data-f="desenhar"]');

  // botões não tiram o cursor da página
  barra.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  doc.addEventListener('selectionchange', guardarSelecao);
  function guardarSelecao() {
    const sel = win.getSelection();
    if (sel.rangeCount && pagina.contains(sel.anchorNode) && editavelDe(sel.anchorNode)) ultimo = sel.getRangeAt(0).cloneRange();
  }
  function voltarSelecao() {
    if (!ultimo) return null;
    editavelDe(ultimo.startContainer)?.focus({ preventScroll: true });
    const sel = win.getSelection();
    sel.removeAllRanges();
    sel.addRange(ultimo);
    return ultimo;
  }

  campo('letra').onchange = () => {
    if (noTitulo) { mudarTitulo('tl-', campo('letra').value); h1.focus(); return; }
    letra = LETRAS[campo('letra').value] ? campo('letra').value : letraPadrao;   // "clássica" só serve para título
    campo('letra').value = letra;
    voltarSelecao();
  };
  campo('tinta').onchange = () => {
    if (noTitulo) { mudarTitulo('tt-', campo('tinta').value); h1.focus(); return; }
    tinta = campo('tinta').value;
    voltarSelecao();
  };
  // ao sair do título, as listas voltam a mostrar a letra e a tinta do texto
  for (const ed of [corpo, margem]) ed.addEventListener('focusin', () => { noTitulo = false; campo('letra').value = letra; campo('tinta').value = tinta; });
  campo('selo').onchange = () => {
    selo = campo('selo').value;
    trocarModo(selo ? 'selo' : 'texto');
  };

  function trocarModo(m) {
    modo = m;
    pagina.classList.toggle('desenhando', m === 'desenho');
    pagina.classList.toggle('pondo-selo', m === 'selo');
    botaoDesenhar.classList.toggle('ativo', m === 'desenho');
    if (m !== 'selo') campo('selo').value = '';
    aviso.textContent = m === 'selo' ? 'Clique na página onde vai o símbolo.' : m === 'desenho' ? 'Desenhe com o mouse. Clique em Desenhar de novo para voltar a escrever.' : '';
  }

  const acoes = {
    riscar() {
      const r = voltarSelecao();
      if (r && !r.collapsed) riscar(r, false);
      else aviso.textContent = 'Marque o trecho que vai riscar.';
    },
    corrigir() {
      const r = voltarSelecao();
      if (!r || r.collapsed) { aviso.textContent = 'Marque o trecho que vai corrigir.'; return; }
      riscar(r, false);
      garantirFresca('ins');
    },
    circular() {
      const r = voltarSelecao();
      if (!r || r.collapsed) { aviso.textContent = 'Marque o trecho que vai circular.'; return; }
      envolver(r, 'mark', 'mark');
    },
    nota: () => novaNota('rabisco'),
    lapis: () => novaNota('mesa'),
    desenhar: () => trocarModo(modo === 'desenho' ? 'texto' : 'desenho'),
    desfazer: () => feitosAgora.pop()?.remove(),
    async guardar() {
      doc.removeEventListener('selectionchange', guardarSelecao);
      await op.aoGuardar?.(coletar());
    },
    desistir() {
      doc.removeEventListener('selectionchange', guardarSelecao);
      op.aoDesistir?.();
    },
  };
  barra.addEventListener('click', e => {
    const b = e.target.closest('button[data-f]');
    if (!b) return;
    aviso.textContent = '';
    acoes[b.dataset.f]();
  });

  function novaNota(classe) {
    const nota = el('div', classe);
    nota.dataset.nova = '';
    margem.insertBefore(nota, margem.querySelector('.desenho'));
    tornarEditavel(nota);
    nota.focus();
    cursor(nota, 0);
    garantirFresca();
    conferirEspaco();
  }

  // Avisa quando o texto não cabe mais.
  function conferirEspaco() {
    const cheio = [corpo, margem].some(e => e.scrollHeight > e.clientHeight + 2);
    if (cheio) aviso.textContent = 'A página encheu: o que passar da borda não aparece. Continue em outra página.';
    else if (aviso.textContent.startsWith('A página encheu')) aviso.textContent = '';
  }

  // ----- desenho e símbolos -----
  const livre = pagina.querySelector('svg.livre');
  const tracos = livre.querySelector('.tracos');
  const NS = 'http://www.w3.org/2000/svg';
  const ponto = e => {
    const b = livre.getBoundingClientRect();
    return [(e.clientX - b.left) / b.width * 148, (e.clientY - b.top) / b.height * 210];
  };
  const fmt = n => Math.round(n * 10) / 10;
  let traco = null;
  let pts = [];
  livre.addEventListener('pointerdown', e => {
    if (modo === 'selo') {
      const [x, y] = ponto(e);
      const tam = 12;
      const g = Math.round(Math.random() * 30 - 15);
      const u = doc.createElementNS(NS, 'use');
      u.setAttribute('href', `#${selo}`);
      Object.entries({ x: x - tam / 2, y: y - tam / 2, width: tam, height: tam, transform: `rotate(${g} ${fmt(x)} ${fmt(y)})`, class: `tinta-${tinta}` })
        .forEach(([k, v]) => u.setAttribute(k, typeof v === 'number' ? fmt(v) : v));
      Object.assign(u.dataset, { s: selo, x: fmt(x), y: fmt(y), tam, g, t: tinta });
      livre.append(u);
      feitosAgora.push(u);
      trocarModo('texto');
      return;
    }
    if (modo !== 'desenho') return;
    e.preventDefault();
    livre.setPointerCapture(e.pointerId);
    pts = [ponto(e)];
    traco = doc.createElementNS(NS, 'path');
    traco.setAttribute('class', `tinta-${tinta}`);
    tracos.append(traco);
    desenhar();
  });
  livre.addEventListener('pointermove', e => {
    if (!traco) return;
    const p = ponto(e);
    const [ux, uy] = pts.at(-1);
    if (Math.hypot(p[0] - ux, p[1] - uy) < 0.5) return;
    pts.push(p);
    desenhar();
  });
  const soltar = () => {
    if (!traco) return;
    if (pts.length === 1) { pts.push([pts[0][0] + 0.2, pts[0][1] + 0.2]); desenhar(); }
    feitosAgora.push(traco);
    traco = null;
  };
  livre.addEventListener('pointerup', soltar);
  livre.addEventListener('pointercancel', soltar);
  function desenhar() {
    traco.setAttribute('d', pts.map(([x, y], i) => `${i ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`).join(' '));
  }

  // ----- guardar -----
  function limpo(origem) {
    const c = origem.cloneNode(true);
    c.removeAttribute('contenteditable');
    const w = doc.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    const nos = [];
    for (let n; (n = w.nextNode());) nos.push(n);
    for (const n of nos) {
      n.data = n.data.replaceAll(ZW, '');
      if (!n.data) n.remove();
    }
    for (const f of [...c.querySelectorAll(`.${FRESCA}`)]) {
      f.classList.remove(FRESCA);
      delete f.dataset.estilo;
      if (!f.className) f.removeAttribute('class');
      if (!f.textContent && !f.querySelector('img, br')) f.remove();
      else if (f.tagName === 'SPAN' && !f.attributes.length) f.replaceWith(...f.childNodes);
    }
    for (const v of [...c.querySelectorAll('del, ins, mark, span')]) if (!v.textContent && !v.querySelector('img, br')) v.remove();
    const html = c.innerHTML.trim();
    return /^(<p>(<br>)?<\/p>)*$/.test(html) ? '' : html;
  }

  function coletar() {
    const tintaDe = e => (e.getAttribute('class') || '').match(/tinta-(\w+)/)?.[1] || 'preta';
    const lt = classeDe('tl-');
    const tt = classeDe('tt-');
    return {
      titulo: h1.textContent.trim(),
      letraTitulo: lt === (tituloPadrao.letraTitulo || 'classica') ? null : lt,
      tintaTitulo: tt === (tituloPadrao.tintaTitulo || 'preta') ? null : tt,
      cabeca: cabeca.textContent.trim(),
      html: limpo(corpo),
      rabiscos: [...margem.querySelectorAll('.rabisco')].map(limpo).filter(Boolean),
      mesa: [...margem.querySelectorAll('.mesa')].map(limpo).filter(Boolean),
      tracos: [...tracos.querySelectorAll('path')].map(p => ({ d: p.getAttribute('d'), t: tintaDe(p) })),
      selos: [...livre.querySelectorAll('use[data-s]')].map(u => ({
        s: u.dataset.s, x: +u.dataset.x, y: +u.dataset.y, tam: +u.dataset.tam, g: +u.dataset.g, t: u.dataset.t,
      })),
    };
  }

  corpo.focus({ preventScroll: true });
  return { coletar };
}
