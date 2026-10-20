# Galeria Q-CORE da Ferren

Site estático (HTML, CSS e JS, sem dependências) com a galeria dos estilos Q-CORE da Ferren: carrossel 3D, as 25 roupas assinadas, a ala de terror "After Dark" (um passeio pela noite controlado pela rolagem) e o link da comunidade no Discord.

## Onde editar

| O quê | Onde |
|---|---|
| **Roupas da coleção** | `SKINS` e `RING` (as que aparecem no carrossel) no começo de [js/main.js](js/main.js). As imagens ficam em `img/skins/full` e `img/skins/thumb`. |
| **Cenas de terror** | `NIGHT` em [js/main.js](js/main.js): fundo, roupa recortada, posição (`center`, `left`, `right`) e o clima da cena (`ash`, `embers`, `rain`, `bats`, `fireflies`; `storm: true` liga os relâmpagos). |
| **Cores e fontes** | No topo de [css/style.css](css/style.css). |
| **Links** | Discord e Roblox em [index.html](index.html). |

## Imagens novas

Os arquivos em `img/` são gerados por `tools/prepare.py` a partir das fotos do canal #outfit e das imagens de referência (a pasta `tools/` fica só no PC, não vai para o GitHub):

```bash
python tools/prepare.py <pasta das roupas> <pasta das referências> [skins] [horror] [scenes]
```

## Site no ar

Endereço: **https://imghostxz.github.io/ferren-qcore/** (GitHub Pages, repositório `imghostxz/ferren-qcore`).

Para atualizar depois de editar algo, rode nesta pasta:

```bash
git add -A && git commit -m "Update site" && git push
```

O GitHub publica a nova versão em 1 ou 2 minutos.
