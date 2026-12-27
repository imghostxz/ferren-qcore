# Galeria Q-CORE da Ferren

Site estático (HTML, CSS e JS, sem dependências) com a galeria dos estilos Q-CORE da Ferren: anel 3D, as 25 roupas assinadas, a ala de terror "After Dark" (um passeio pela noite controlado pela rolagem), o link da comunidade no Discord e a página de termos e privacidade.

## Onde editar

| O quê | Onde |
|---|---|
| **Roupas da coleção** | `SKINS` e `RING` (as do anel 3D; a primeira começa de frente) no bloco **EDIT HERE**, no começo de [js/main.js](js/main.js). As imagens ficam em `img/skins/full` e `img/skins/thumb`. |
| **Roupas em destaque** | `FEATURED`, no mesmo bloco: aparecem grandes na coleção. Com 25 roupas, 5 destaques fecham a grade sem buracos. No celular só o primeiro fica grande. Se o total de roupas mudar, confira o fim da grade. |
| **Cenas de terror** | `NIGHT`, no mesmo bloco: fundo, roupa recortada, posição (`center`, `left`, `right`) e o clima da cena (`ash`, `embers`, `rain`, `bats`, `fireflies`; `storm: true` liga os relâmpagos). |
| **Cores, tamanhos e fontes** | No topo de [css/style.css](css/style.css). |
| **Links** | Discord e Roblox em [index.html](index.html) e [terms.html](terms.html). |
| **Termos e privacidade** | [terms.html](terms.html). Só diz o que é verdade hoje: se um dia o site ganhar estatísticas, formulário ou cookies, atualize a parte de privacidade antes de publicar. |

## Fontes

Três famílias, guardadas em `fonts/` (nada vem do Google quando alguém abre o site): **Anton** (título e cabeçalhos, como no pôster), **Jost** (leitura) e **Mrs Saint Delafield** (só a assinatura da Ferren). Todas têm licença OFL; os arquivos `OFL-*.txt` precisam ficar junto delas.

## Segurança

- A política de segurança (CSP) fica em **três lugares iguais**: `index.html`, `terms.html` e `_headers`. Mudou em um, mude nos outros.
- Ela só aceita arquivos do próprio site. Código dentro do HTML (`<script>...</script>`, `onclick`, `style="..."`) e arquivos de outros sites são bloqueados de propósito.
- O `_headers` só funciona na **Cloudflare Pages** e precisa estar na **raiz** do que for publicado. O GitHub Pages ignora esse arquivo.
- Se a galeria for publicada como subpasta junto com outros sites, junte estas regras ao `_headers` da raiz e troque `/*` por `/ferren-qcore/*` e `/fonts/*` por `/ferren-qcore/fonts/*`. Sem isso, a política valeria para os outros sites também.
- Na Cloudflare, deixe desligados o Web Analytics automático e o Rocket Loader: a política bloqueia os dois, e o texto de privacidade diz que não há estatísticas.

## Se o endereço do site mudar

Troque `https://imghostxz.github.io/ferren-qcore/` nas linhas `canonical`, `og:url` e `og:image` de `index.html` e `terms.html`. O resto usa caminhos relativos e funciona em qualquer endereço. Dentro de uma subpasta, o endereço precisa terminar com `/`.

## Imagens novas

Os arquivos em `img/` são gerados por `tools/prepare.py` a partir das fotos do canal #outfit e das imagens de referência (a pasta `tools/` fica só no PC, não vai para o GitHub):

```bash
python tools/prepare.py <pasta das roupas> <pasta das referências> [skins] [horror] [scenes]
```

## Site no ar

Endereço: **https://qcore.myghostly.com/** (Cloudflare). Cópia antiga: https://imghostxz.github.io/ferren-qcore/ (GitHub Pages). Um push atualiza só o GitHub; a Cloudflare precisa de `wrangler deploy`.

Para atualizar depois de editar algo, rode nesta pasta:

```bash
git add -A && git commit -m "Update site" && git push
```

O GitHub publica a nova versão em 1 ou 2 minutos.
