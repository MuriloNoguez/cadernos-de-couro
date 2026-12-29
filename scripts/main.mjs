// Cadernos de Couro: Journal Entries que abrem como um caderno de verdade.
// - Cada caderno é um Journal Entry; cada página do caderno é uma página de texto dele.
// - A capa fica em flags["cadernos-de-couro"].capa.
// - Um caderno pode virar item no inventário: o item guarda o uuid do caderno em flags["cadernos-de-couro"].caderno.

import { montarLivro, LETRAS, LETRAS_TITULO, TINTAS, ESTILOS, PAPEIS } from './livro.mjs';
import { comecarEscrita } from './pena.mjs';

const ID = 'cadernos-de-couro';
const CLASSE = `${ID}.CadernoSheet`;
const { DocumentSheetV2, DialogV2 } = foundry.applications.api;
const NIVEL = () => CONST.DOCUMENT_OWNERSHIP_LEVELS;

let desenhos;   // texto do SVG com os desenhos, carregado uma vez
const carregarDesenhos = async () => (desenhos ??= await fetch(`modules/${ID}/assets/desenhos.svg`).then(r => r.text()).catch(() => ''));

const limpar = html => (foundry.utils.cleanHTML ? foundry.utils.cleanHTML(String(html ?? '')) : String(html ?? '').replace(/</g, '&lt;'));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const estiloValido = e => (ESTILOS[e] ? e : 'couro');
const icone = estilo => `modules/${ID}/assets/livros/${estiloValido(estilo)}.svg`;
const ehCaderno = j => j?.getFlag?.('core', 'sheetClass') === CLASSE;

class CadernoSheet extends DocumentSheetV2 {
  static DEFAULT_OPTIONS = {
    tag: 'div',
    classes: ['cadernos-couro'],
    position: { width: 1100, height: 800 },
    window: {
      resizable: true,
      icon: 'fa-solid fa-book',
      controls: [
        { icon: 'fa-solid fa-up-right-from-square', label: 'Abrir em outra janela', action: 'janela' },
        { icon: 'fa-solid fa-palette', label: 'Mudar a capa', action: 'capa', ownership: 'OWNER' },
      ],
    },
    actions: {
      janela: CadernoSheet.#janela,
      capa: CadernoSheet.#capa,
      novaPagina: CadernoSheet.#novaPagina,
      escrever: CadernoSheet.#escrever,
      arrancar: CadernoSheet.#arrancar,
    },
  };

  #livro;
  #pagina;          // página aberta, para não voltar à capa quando o caderno se redesenha
  #solto = false;
  #escrevendo = null;    // página com a pena na mão: não redesenha para não perder o que foi escrito
  #abrirEscrita = null;  // página nova que abre já para escrever

  get title() {
    return this.document.name;
  }

  get escrevendo() {
    return !!this.#escrevendo;
  }

  async render(...args) {
    if (this.#escrevendo && this.rendered) return this;
    return super.render(...args);
  }

  async _renderHTML() {
    const caderno = this.document;
    const TextEditor = foundry.applications.ux.TextEditor.implementation;
    const paginas = [];
    for (const page of caderno.pages.contents.sort((a, b) => a.sort - b.sort)) {
      if (page.type !== 'text' || !page.testUserPermission(game.user, 'OBSERVER')) continue;
      const dados = foundry.utils.deepClone(page.flags[ID] ?? {});
      if (dados.rende) dados.rende = limpar(dados.rende);
      for (const campo of ['rabiscos', 'mesa']) if (dados[campo]) dados[campo] = [].concat(dados[campo]).map(limpar);
      paginas.push({
        id: page.id,
        nome: page.name,
        html: await TextEditor.enrichHTML(page.text.content ?? '', { secrets: page.isOwner, relativeTo: page }),
        dados,
        podeEscrever: page.isOwner,
      });
    }
    return {
      titulo: caderno.name,
      capa: caderno.getFlag(ID, 'capa') ?? {},
      paginas,
      podeCriar: caderno.isOwner,
      desenhos: await carregarDesenhos(),
    };
  }

  _replaceHTML(dados, content) {
    this.#livro?.destruir();
    const raiz = content.ownerDocument.createElement('div');
    content.replaceChildren(raiz);
    this.#livro = montarLivro(raiz, dados, {
      inicio: this.#pagina,
      desenhos: dados.desenhos,
      podeCriar: dados.podeCriar,
      aoMudar: id => { this.#pagina = id; },
    });
    if (this.#abrirEscrita) {
      const id = this.#abrirEscrita;
      this.#abrirEscrita = null;
      this.#comecarEscrita(id);
    }
  }

  _onClose(options) {
    this.#livro?.destruir();
    this.#livro = undefined;
    this.#escrevendo = null;
    return super._onClose(options);
  }

  // Ao ir para outra janela (ou voltar), redesenha lá dentro.
  _onDetach(...args) {
    this.#solto = true;
    super._onDetach?.(...args);
    this.render();
  }

  _onAttach(...args) {
    this.#solto = false;
    super._onAttach?.(...args);
    this.render();
  }

  #comecarEscrita(id) {
    const page = this.document.pages.get(id);
    if (!page?.isOwner || !this.#livro) return;
    const barra = this.element.ownerDocument.createElement('div');
    const pagina = this.#livro.escrever(id, barra);
    if (!pagina) return;
    this.#escrevendo = id;
    this.#pagina = id;
    comecarEscrita(pagina, {
      barra,
      letraPadrao: this.document.getFlag(ID, 'capa')?.letra || 'caveat',
      tituloPadrao: this.document.getFlag(ID, 'capa') ?? {},
      aoGuardar: async d => {
        this.#escrevendo = null;
        await page.update({
          name: d.titulo || page.name,
          'text.content': d.html,
          [`flags.${ID}.titulo`]: d.titulo,
          [`flags.${ID}.cabeca`]: d.cabeca,
          [`flags.${ID}.letraTitulo`]: d.letraTitulo,
          [`flags.${ID}.tintaTitulo`]: d.tintaTitulo,
          [`flags.${ID}.rabiscos`]: d.rabiscos,
          [`flags.${ID}.mesa`]: d.mesa,
          [`flags.${ID}.tracos`]: d.tracos,
          [`flags.${ID}.selos`]: d.selos,
        });
        this.render();
      },
      aoDesistir: () => {
        this.#escrevendo = null;
        this.render();
      },
    });
  }

  static async #janela() {
    if (typeof this.detachWindow !== 'function') {
      ui.notifications.warn('Esta versão do Foundry não abre fichas em outra janela.');
      return;
    }
    if (this.#solto) await this.attachWindow();
    else await this.detachWindow();
  }

  static async #capa() {
    if (!this.document.isOwner) return;
    const atual = this.document.getFlag(ID, 'capa') ?? {};
    const dados = await perguntarCapa('Capa do caderno', { titulo: this.document.name, ...atual });
    if (!dados) return;
    await this.document.setFlag(ID, 'capa', dados.capa);
    // os itens deste caderno trocam de ícone junto com o tipo de livro
    for (const item of itensDoCaderno(this.document)) {
      if (item.isOwner) await item.update({ img: icone(dados.capa.estilo), [`flags.${ID}.estilo`]: dados.capa.estilo });
    }
  }

  static async #novaPagina() {
    const paginas = this.document.pages.contents;
    const sort = Math.max(0, ...paginas.map(p => p.sort)) + CONST.SORT_INTEGER_DENSITY;
    const [page] = await this.document.createEmbeddedDocuments('JournalEntryPage', [{
      name: 'Página nova',
      type: 'text',
      sort,
      text: { content: '', format: CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML },
      flags: { [ID]: { titulo: '' } },
    }]);
    this.#pagina = page.id;
    this.#abrirEscrita = page.id;
    this.render();
  }

  static #escrever(event, botao) {
    this.#comecarEscrita(botao.dataset.pageId);
  }

  static async #arrancar(event, botao) {
    const page = this.document.pages.get(botao.dataset.pageId);
    if (!page) return;
    const sim = await DialogV2.confirm({
      window: { title: 'Arrancar página' },
      content: `<p>Arrancar a página <strong>${esc(page.name)}</strong>? Não dá para colar de volta.</p>`,
    });
    if (sim) await page.delete();
  }
}

// ---------- formulário da capa ----------

function camposCapa(c, extra = '') {
  const grupo = (rotulo, campo) => `<div class="form-group"><label>${rotulo}</label><div class="form-fields">${campo}</div></div>`;
  const lista = (nome, obj, atual) => `<select name="${nome}">${Object.entries(obj).map(([k, v]) =>
    `<option value="${k}" ${k === atual ? 'selected' : ''}>${esc(typeof v === 'string' ? v : v.nota ? `${v.nome} (${v.nota})` : v.nome)}</option>`).join('')}</select>`;
  const estilo = estiloValido(c.estilo);
  return `
    ${grupo('Título', `<input type="text" name="titulo" value="${esc(c.titulo)}">`)}
    ${grupo('Subtítulo', `<input type="text" name="subtitulo" value="${esc(c.subtitulo)}">`)}
    ${grupo('Nome no pé da capa', `<input type="text" name="marca" value="${esc(c.marca)}">`)}
    ${grupo('Tipo de livro', lista('estilo', ESTILOS, estilo))}
    ${grupo('Cor da capa', `<input type="color" name="cor" value="${esc(c.cor || ESTILOS[estilo].cor)}">`)}
    ${grupo('Papel', lista('papel', PAPEIS, c.papel || 'pergaminho'))}
    ${grupo('Letra do dono', lista('letra', LETRAS, c.letra || 'caveat'))}
    ${grupo('Letra dos títulos', lista('letraTitulo', LETRAS_TITULO, c.letraTitulo || 'classica'))}
    ${grupo('Tinta dos títulos', lista('tintaTitulo', TINTAS, c.tintaTitulo || 'preta'))}
    ${grupo('Imagem na capa', `<file-picker name="imagem" type="image" value="${esc(c.imagem)}"></file-picker>`)}
    ${grupo('Tira ou fecho', `<input type="checkbox" name="tira" ${c.tira === false ? '' : 'checked'}>`)}
    ${extra}`;
}

// Abre o formulário. Devolve { capa, ator } ou null.
async function perguntarCapa(titulo, c, extra = '') {
  const dados = await DialogV2.input({
    window: { title: titulo, icon: 'fa-solid fa-book' },
    position: { width: 460 },
    content: camposCapa(c, extra),
    ok: { label: 'Guardar', icon: 'fa-solid fa-check' },
    render: (event, dialogo) => {
      // trocar o tipo de livro troca a cor para a cor dele
      const form = (dialogo?.element ?? event?.target?.element)?.querySelector('form');
      form?.elements.estilo?.addEventListener('change', () => { form.elements.cor.value = ESTILOS[form.elements.estilo.value].cor; });
    },
  }).catch(() => null);
  if (!dados) return null;
  return {
    capa: {
      titulo: dados.titulo, subtitulo: dados.subtitulo, marca: dados.marca,
      estilo: estiloValido(dados.estilo), cor: dados.cor, papel: dados.papel, letra: dados.letra,
      letraTitulo: dados.letraTitulo, tintaTitulo: dados.tintaTitulo,
      imagem: dados.imagem || '', tira: !!dados.tira,
    },
    ator: dados.ator || '',
  };
}

// ---------- cadernos e itens ----------

// Quem é dono do documento (ator ou item) vira dono do caderno.
function donosDe(doc) {
  const { NONE, OWNER } = NIVEL();
  const o = { default: NONE, [game.user.id]: OWNER };
  for (const [id, n] of Object.entries(doc?.ownership ?? {})) if (id !== 'default' && n >= OWNER) o[id] = OWNER;
  return o;
}

function tipoItem() {
  const tipos = game.documentTypes?.Item ?? Object.keys(CONFIG.Item.dataModels ?? CONFIG.Item.typeLabels ?? {});
  return ['loot', 'item', 'gear', 'equipment'].find(t => tipos.includes(t)) ?? tipos.find(t => t !== 'base') ?? 'base';
}

const itensDoCaderno = caderno => [...game.items, ...game.actors.contents.flatMap(a => a.items.contents)]
  .filter(i => i.getFlag(ID, 'caderno') === caderno.uuid);

async function criarJournal(nome, capa, ownership) {
  return JournalEntry.create({
    name: nome,
    ownership,
    flags: { core: { sheetClass: CLASSE }, [ID]: { capa: { ...capa, titulo: capa.titulo || nome } } },
  });
}

// Põe o caderno no inventário do ator.
async function darItem(ator, caderno) {
  const estilo = estiloValido(caderno.getFlag(ID, 'capa')?.estilo);
  const [item] = await ator.createEmbeddedDocuments('Item', [{
    name: caderno.name,
    type: tipoItem(),
    img: icone(estilo),
    flags: { [ID]: { livro: true, estilo, caderno: caderno.uuid } },
    system: { description: { value: '<p>Um caderno. Use o item (ou "Abrir caderno" no topo da ficha) para ler e escrever.</p>' } },
  }]);
  return item;
}

// Abre o caderno do item. Item sem caderno ainda (modelo em branco) ganha um agora.
async function abrirDoItem(item) {
  const uuid = item.getFlag(ID, 'caderno');
  const caderno = uuid ? await fromUuid(uuid) : null;
  if (caderno) {
    if (!caderno.testUserPermission(game.user, 'OBSERVER')) return ui.notifications.warn('Este caderno não é seu para ler.');
    return caderno.sheet.render(true);
  }
  if (!JournalEntry.canUserCreate(game.user) || !item.isOwner) {
    return ui.notifications.warn('Este caderno ainda está em branco. Peça ao mestre para abrir uma vez.');
  }
  const novo = await criarJournal(item.name, { estilo: item.getFlag(ID, 'estilo') }, donosDe(item.actor ?? item));
  await item.setFlag(ID, 'caderno', novo.uuid);
  novo.sheet.render(true);
}

// Novo caderno, com formulário. Se escolher um ator, o caderno vai para o inventário dele.
async function novoCaderno() {
  const atores = game.user.isGM ? game.actors.filter(a => a.hasPlayerOwner) : game.actors.filter(a => a.isOwner);
  const padrao = game.user.character?.id ?? '';
  const extra = atores.length ? `<div class="form-group"><label>Guardar no inventário de</label><div class="form-fields"><select name="ator">
      <option value="">ninguém (só na aba de Journal)</option>
      ${atores.map(a => `<option value="${a.id}" ${a.id === padrao ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
    </select></div></div>` : '';
  const dados = await perguntarCapa('Novo caderno', { titulo: `Caderno de ${game.user.character?.name ?? game.user.name}` }, extra);
  if (!dados) return null;
  const ator = game.actors.get(dados.ator);
  const caderno = await criarJournal(dados.capa.titulo || 'Caderno', dados.capa, donosDe(ator));
  if (ator) await darItem(ator, caderno);
  caderno?.sheet.render(true);
  return caderno;
}

// Um item em branco de cada tipo de livro, numa pasta, para o mestre arrastar para os jogadores.
async function criarModelos() {
  const pasta = game.folders.find(f => f.type === 'Item' && f.name === 'Cadernos em branco')
    ?? await Folder.create({ name: 'Cadernos em branco', type: 'Item' });
  const ja = new Set(pasta.contents.map(i => i.getFlag(ID, 'estilo')));
  const novos = Object.entries(ESTILOS).filter(([k]) => !ja.has(k)).map(([estilo, { nome }]) => ({
    name: nome,
    type: tipoItem(),
    img: icone(estilo),
    folder: pasta.id,
    flags: { [ID]: { livro: true, estilo } },
    system: { description: { value: '<p>Um caderno em branco. Quando cair no inventário de alguém, vira o caderno dessa pessoa.</p>' } },
  }));
  if (novos.length) await Item.createDocuments(novos);
  ui.notifications.info(`Pasta "Cadernos em branco" pronta (${Object.keys(ESTILOS).length} tipos de livro).`);
}

// ---------- ganchos ----------

Hooks.once('init', () => {
  foundry.applications.apps.DocumentSheetConfig.registerSheet(JournalEntry, ID, CadernoSheet, {
    label: 'Caderno de couro',
    makeDefault: false,
  });
  game.modules.get(ID).api = { novoCaderno, darItem, abrirDoItem, criarModelos, CadernoSheet, ESTILOS, LETRAS, LETRAS_TITULO, TINTAS, PAPEIS };
});

// Páginas mudaram: redesenha o caderno aberto (menos se alguém estiver escrevendo nele).
for (const evento of ['create', 'update', 'delete']) {
  Hooks.on(`${evento}JournalEntryPage`, page => {
    const sheet = page.parent?.sheet;
    if (sheet instanceof CadernoSheet && sheet.rendered && !sheet.escrevendo) sheet.render();
  });
}

// Item de caderno caiu num inventário (só o mestre conectado age, uma vez):
// - modelo em branco ganha um caderno próprio;
// - caderno que já existe passa a ser também de quem recebeu.
Hooks.on('createItem', async item => {
  if (!game.users.activeGM?.isSelf || !item.actor || !item.getFlag(ID, 'livro')) return;
  const uuid = item.getFlag(ID, 'caderno');
  const caderno = uuid ? await fromUuid(uuid) : null;
  if (!caderno) {
    const novo = await criarJournal(item.name, { estilo: item.getFlag(ID, 'estilo') }, donosDe(item.actor));
    await item.setFlag(ID, 'caderno', novo.uuid);
    return;
  }
  const { OWNER } = NIVEL();
  const mais = Object.fromEntries(Object.entries(item.actor.ownership).filter(([id, n]) => id !== 'default' && n >= OWNER && caderno.ownership[id] !== OWNER).map(([id]) => [id, OWNER]));
  if (Object.keys(mais).length) await caderno.update({ ownership: mais });
});

// Arrastar um caderno da aba de Journal para a ficha de um personagem cria o item.
Hooks.on('dropActorSheetData', (ator, sheet, data) => {
  if (data?.type !== 'JournalEntry' || !ator.isOwner) return;
  const caderno = fromUuidSync(data.uuid);
  if (!ehCaderno(caderno)) return;
  darItem(ator, caderno);
  return false;
});

// Usar o item no dnd5e abre o caderno em vez de mandar o cartão no chat.
for (const gancho of ['dnd5e.preUseItem', 'dnd5e.preDisplayCard', 'dnd5e.preDisplayCardV2']) {
  Hooks.on(gancho, item => {
    const it = item?.item ?? item;
    if (!it?.getFlag?.(ID, 'livro')) return;
    abrirDoItem(it);
    return false;
  });
}

// "Abrir caderno" no topo da ficha do item (fichas novas e antigas).
Hooks.on('getHeaderControlsDocumentSheetV2', (app, controles) => {
  if (!(app.document instanceof Item) || !app.document.getFlag(ID, 'livro')) return;
  app.options.actions.abrirCaderno ??= () => abrirDoItem(app.document);
  controles.unshift({ icon: 'fa-solid fa-book-open', label: 'Abrir caderno', action: 'abrirCaderno' });
});
Hooks.on('getItemSheetHeaderButtons', (app, botoes) => {
  if (!app.document?.getFlag(ID, 'livro')) return;
  botoes.unshift({ label: 'Abrir caderno', class: 'abrir-caderno', icon: 'fa-solid fa-book-open', onclick: () => abrirDoItem(app.document) });
});

const botaoNaAba = (html, classe, texto, acao) => {
  const raiz = html instanceof HTMLElement ? html : html[0];
  if (raiz.querySelector(`.${classe}`)) return;
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = classe;
  botao.innerHTML = `<i class="fa-solid fa-book"></i> ${texto}`;
  botao.addEventListener('click', acao);
  (raiz.querySelector('.header-actions') ?? raiz.querySelector('header') ?? raiz).append(botao);
};

// Botão "Novo caderno" na aba de Journal.
Hooks.on('renderJournalDirectory', (app, html) => {
  if (JournalEntry.canUserCreate(game.user)) botaoNaAba(html, 'cadernos-novo', 'Novo caderno', () => novoCaderno());
});

// Botão "Cadernos em branco" na aba de Itens (só o mestre).
Hooks.on('renderItemDirectory', (app, html) => {
  if (game.user.isGM) botaoNaAba(html, 'cadernos-modelos', 'Cadernos em branco', () => criarModelos());
});
