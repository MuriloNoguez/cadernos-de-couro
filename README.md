# Cadernos de Couro

Módulo para **Foundry VTT** (v13 e v14) que transforma Journal Entries em cadernos de verdade: capa fechada, duas páginas abertas, folha que vira com sombra, papel manchado e letra de mão.

Cada jogador pode ter o seu caderno de anotações, com o tipo de livro, a cor da capa, o papel, a letra e as tintas que quiser. Quem escreve num caderno de papel não apaga: risca. Aqui é igual.

![Caderno aberto](docs/livro-aberto.png)

## Para que serve

- **Diário do personagem:** cada jogador anota a sessão no próprio caderno, na letra do personagem.
- **Caderno de receitas, herbário, bestiário, livro de feitiços:** qualquer coisa que o personagem escreveria à mão.
- **Item de verdade no inventário:** o caderno pode ser um item na ficha. Dá para entregar, trocar ou roubar, e quem fica com ele passa a poder ler.
- **Segunda tela:** o caderno abre numa janela separada, para ficar aberto no outro monitor enquanto o mapa ocupa a tela principal.

## O que tem

### Livro que folheia

- Abre com a capa fechada. Clique na página da direita para avançar e na da esquerda para voltar.
- Também folheia pelas setas do teclado, pelos botões embaixo do livro ou pela lista de páginas. As setas só valem com o caderno em foco, para não mexer os tokens.
- A folha vira em 3D, com sombra. O livro se ajusta ao tamanho da janela.

| Capa fechada | Folha virando |
|---|---|
| ![Capa](docs/capa-fechada.png) | ![Virando](docs/virando.png) |

### Escrever como em papel

Clique na pena que aparece no canto da página (ou em **+ página**). A página vira papel editável, e embaixo aparece a barra de escrita.

![Escrevendo](docs/escrevendo.png)

- **Apagar risca.** O texto que já estava escrito ganha um risco por cima. O que você escreveu agora, antes de guardar, apaga de verdade, porque a tinta ainda está fresca.
- **Corrigir:** marque um trecho e clique em Corrigir. O trecho é riscado e a correção vai escrita pequena por cima, como na foto (~~Todo~~ *Cada*).
- **Riscar** e **Circular** trechos marcados.
- **Nota no canto:** anotação na margem, a pena. **Nota a lápis:** anotação cinza, boa para regras e lembretes do jogo.
- **Letra e Tinta:** escolha antes de escrever; dá para misturar letras e tintas na mesma página.
- **Título:** clique no título e escolha Letra e Tinta. O título dessa página muda.

  ![Título em outra letra e tinta](docs/titulos.png)

- **Símbolos:** escolha um (estrela, caveira, chave, lua, poção…) e clique na página para carimbar.
- **Desenhar:** rabisque à mão livre com o mouse. "Desfazer desenho" tira só o que foi feito agora.
- **Guardar** grava tudo. **Desistir** volta como estava.
- A barra avisa quando o texto passa da borda da página.

Não existe "desfazer" do teclado. Em papel também não.

### Tipos de livro

Sete tipos de capa. Cada um tem cor própria, que dá para trocar.

![Tipos de capa](docs/capas.png)

| Tipo | Como é |
|---|---|
| Couro marrom | Costura, tira com botão e cordão |
| Couro preto | Título dourado, costura clara |
| Encadernado de pano | Cantoneiras de metal, etiqueta de pano |
| Grimório | Moldura dourada dupla, fecho com pedra vermelha |
| Tomo vermelho | Nervuras na lombada, cantoneiras douradas |
| Caderneta de viagem | Couro cru, sem costura, amarrada com cordão |
| Diário com fecho | Fecho de metal com fechadura |

Também dá para pôr uma **imagem** na capa (brasão, mapa, retrato), que aparece misturada ao couro.

### Papel

Pergaminho velho, papel creme, pautado, quadriculado ou papel escuro.

| Grimório, papel escuro, títulos góticos em púrpura | Tomo, papel pautado, títulos em azul |
|---|---|
| ![Grimório](docs/personalizado.png) | ![Tomo pautado](docs/pautado.png) |

### Letras

Nove jeitos de escrever. A **letra do dono** vale para o caderno todo. A **letra dos títulos** pode ser a clássica (de livro impresso, com capitular gótica) ou qualquer uma das de mão.

![Letras](docs/letras.png)

| Nome | Fonte |
|---|---|
| Ligeira | Caveat |
| Firme | Kalam |
| Caprichada | Dancing Script |
| Garrancho | Reenie Beanie |
| Enrolada | Homemade Apple |
| Fina | La Belle Aurore |
| De escriba | IM Fell English |
| De forma | Patrick Hand |
| Gótica | UnifrakturMaguntia |

### Tintas

Preta é a padrão: a mais comum. As outras são caras ou raras no mundo do jogo. O texto de cada tinta só dá o clima; o mestre decide se o personagem consegue comprar.

![Tintas e símbolos](docs/tintas.png)

| Tinta | Do que é feita |
|---|---|
| Preta | fuligem e goma, a de todo dia |
| Lápis | grafite, some com o tempo |
| Sépia | tinta de lula, barata nos portos |
| Verde | verdete de cobre, come o papel |
| Vermelha | cinábrio, cara |
| Azul | lápis-lazúli moído, caríssima |
| Púrpura | de caramujo do mar, coisa de nobre |
| Dourada | pó de ouro, rara |
| Prateada | pó de prata, rara |

### Caderno como item

![Ícones dos itens](docs/icones.png)

Cada tipo de livro tem um ícone próprio para o inventário.

- **Novo caderno** (aba de Journal): o formulário tem o campo "Guardar no inventário de". Escolha o personagem: o caderno é criado e já cai na ficha dele.
- **Cadernos em branco** (aba de Itens, só o mestre): cria uma pasta com um caderno em branco de cada tipo. Arraste um deles para a ficha de um jogador. Ao cair no inventário, ele vira o caderno daquele personagem, sem nada escrito.
- **Arrastar um caderno** da aba de Journal para a ficha de um personagem também cria o item.
- **Abrir:** no dnd5e, usar o item abre o caderno em vez de mandar o cartão no chat. Em qualquer sistema, a ficha do item ganha o botão "Abrir caderno" no topo.
- **Passar adiante:** quando o item cai na ficha de outro personagem, o dono desse personagem também passa a poder ler e escrever no caderno.
- Trocar o tipo de livro na capa troca o ícone do item.

## Instalar

O módulo tem que ficar no computador onde o Foundry roda (o do mestre ou o servidor).

### Pelo link do manifesto (recomendado)

1. No Foundry, na tela inicial: **Complementos (Add-on Modules) > Instalar Módulo**.
2. No campo "URL do Manifesto", cole:
   ```
   https://github.com/MuriloNoguez/cadernos-de-couro/releases/latest/download/module.json
   ```
3. Clique em Instalar.
4. Dentro do mundo: **Configurações > Gerenciar Módulos**, marque **Cadernos de Couro** e salve.

Atualizações aparecem no próprio Foundry.

### Na mão

1. Baixe `cadernos-de-couro.zip` da [página de versões](https://github.com/MuriloNoguez/cadernos-de-couro/releases).
2. Descompacte em `Data/modules/`. Deve ficar `Data/modules/cadernos-de-couro/module.json`.
3. Reinicie o Foundry e ative o módulo no mundo.

## Como usar

### Jogador

1. Abra o caderno que o mestre te deu (pela ficha ou pela aba de Journal).
2. Clique em **+ página** para escrever uma página nova, ou na pena de uma página que já existe.
3. Escreva, risque, anote, carimbe e desenhe. Clique em **Guardar**.
4. No menu da janela (os três pontinhos):
   - **Mudar a capa:** tipo de livro, cor, papel, letras, tinta dos títulos, imagem.
   - **Abrir em outra janela:** leva o caderno para o segundo monitor.

Para criar o próprio caderno pelo botão "Novo caderno", o jogador precisa da permissão "Criar Journal Entries" (Configurações > Permissões do usuário). Sem ela, o mestre entrega um caderno em branco como item.

### Mestre

- **Cadernos em branco** na aba de Itens cria os modelos. É só arrastar para os personagens.
- Para transformar um Journal Entry qualquer em caderno: abra-o, clique no ícone de ficha (Sheet) no topo e escolha "Caderno de couro".
- Quem vê o quê segue a posse normal do Foundry: o dono escreve, quem tem "Observador" só lê, quem tem "Nenhum" não vê. Cada página pode ter a própria posse, para esconder páginas.

### Importar um caderno pronto

A pasta [exemplos](exemplos/) tem um caderno de receitas completo, com 41 páginas, de um bardo cozinheiro:

1. Crie um Journal Entry qualquer.
2. Clique nele com o botão direito e escolha **Import Data**.
3. Selecione `exemplos/caderno-de-receitas.json`.

## Para quem quer mexer no código

```
module.json          manifesto do Foundry
scripts/livro.mjs    desenha capa e páginas e vira a folha (não usa nada do Foundry)
scripts/pena.mjs     modo de escrita: rasura, correção, notas, símbolos, desenho (não usa nada do Foundry)
scripts/main.mjs     liga tudo ao Foundry: ficha do caderno, capa, itens, botões e ganchos
styles/cadernos.css  aparência; tudo preso dentro de .cadernos-couro
assets/desenhos.svg  desenhos e símbolos a traço de pena
assets/livros/       ícones dos itens, um por tipo de livro
fonts/               fontes locais (nada vem da internet)
exemplos/            caderno pronto para importar
docs/                imagens deste README
```

### Onde os dados ficam

Tudo fica em documentos normais do Foundry. Não tem configuração escondida nem banco de dados à parte.

- **Caderno:** um Journal Entry com `flags.core.sheetClass = "cadernos-de-couro.CadernoSheet"`.
- **Capa:** `flags["cadernos-de-couro"].capa` do Journal Entry:
  ```json
  { "titulo": "Diário da Lyra", "subtitulo": "não abrir", "marca": "L.",
    "estilo": "grimorio", "cor": "#2a1b33", "papel": "escuro", "imagem": "",
    "tira": true, "letra": "aurore", "letraTitulo": "gotica", "tintaTitulo": "roxa" }
  ```
- **Página:** uma página de texto do Journal Entry. O texto vai em `text.content`, como HTML normal:
  - Rasura é `<del>`, correção é `<ins>`, círculo é `<mark>`.
  - Trecho em outra letra ou tinta é `<span class="letra-kalam tinta-azul">`.
- **Extras da página:** em `flags["cadernos-de-couro"]` da página, todos opcionais:

  | campo | o que é |
  |---|---|
  | `titulo` | título com capitular (se faltar, usa o nome da página; `""` tira o título) |
  | `cabeca` | texto pequeno no alto da página |
  | `rende` | linha logo abaixo do título |
  | `rabiscos` | notas no canto, a pena (lista de HTML) |
  | `mesa` | notas a lápis (lista de HTML) |
  | `letraTitulo`, `tintaTitulo` | letra e tinta do título só desta página |
  | `tracos` | desenhos à mão: `[{ "d": "M10 20 L15 22", "t": "vermelha" }]`, em mm (página de 148 × 210) |
  | `selos` | símbolos: `[{ "s": "estrela", "x": 120, "y": 30, "tam": 12, "g": -8, "t": "dourada" }]` |
  | `desenho` | desenho grande no pé da margem: `trigo`, `colher`, `cabra`, `tacho`, `peixe`, `pimenta` |
  | `marcas` | sujeira no papel: `dedo`, `dedo-vermelho`, `queimado`, `rabisco` |

- **Item:** `flags["cadernos-de-couro"] = { livro: true, estilo, caderno: "<uuid do Journal Entry>" }`. Item sem `caderno` é um modelo em branco.

### API

```js
const api = game.modules.get('cadernos-de-couro').api;
await api.novoCaderno();                // abre o formulário de caderno novo
await api.darItem(ator, caderno);       // põe um caderno no inventário de um ator
await api.abrirDoItem(item);            // abre o caderno de um item
await api.criarModelos();               // pasta "Cadernos em branco" (mestre)
```

### Testar fora do Foundry

`livro.mjs` e `pena.mjs` rodam em qualquer página. Basta um elemento com a classe `cadernos-couro` e o CSS carregado:

```js
import { montarLivro } from './scripts/livro.mjs';
import { comecarEscrita } from './scripts/pena.mjs';

const livro = montarLivro(raiz, {
  titulo: 'Teste',
  capa: { estilo: 'tomo', papel: 'pautado' },
  paginas: [{ id: 'a', nome: 'Primeira', html: '<p>Olá</p>', dados: {}, podeEscrever: true }],
}, { desenhos: await fetch('assets/desenhos.svg').then(r => r.text()) });

const barra = document.createElement('div');
comecarEscrita(livro.escrever('a', barra), { barra, aoGuardar: dados => console.log(dados) });
```

As imagens deste README foram tiradas assim, num Chrome sem janela, com um script que digita, apaga e desenha de verdade na página.

## O que ainda não foi testado dentro do Foundry

O livro, a escrita, as capas, as letras e as tintas foram testados fora do Foundry. Estes pontos dependem do Foundry e ainda não foram conferidos num mundo de verdade:

- **Outra janela:** usa `detachWindow()`, função nova do Foundry v14. Se ela não existir, aparece um aviso e nada quebra.
- **Visual na janela solta:** não está confirmado que o CSS e as fontes vão junto para a janela separada.
- **dnd5e:** usar o item abre o caderno pelos ganchos `dnd5e.preUseItem`, `dnd5e.preDisplayCard` e `dnd5e.preDisplayCardV2`. Os nomes desses ganchos mudam entre versões do sistema. Se nenhum deles existir na sua versão, use o botão "Abrir caderno" no topo da ficha do item.
- **Arrastar para a ficha:** depende do gancho `dropActorSheetData`, que a ficha do sistema precisa chamar.

Se algo não funcionar, abra uma [issue](https://github.com/MuriloNoguez/cadernos-de-couro/issues) dizendo a versão do Foundry e do sistema.

## Créditos

- **Fontes** (todas do Google Fonts, guardadas em `fonts/`):
  - Caveat, Kalam, Dancing Script, Reenie Beanie, La Belle Aurore, IM Fell English, Patrick Hand e UnifrakturMaguntia: SIL Open Font License 1.1.
  - Homemade Apple: Apache License 2.0.
- **Desenhos, ícones e código:** feitos para este módulo, licença [MIT](LICENSE).
