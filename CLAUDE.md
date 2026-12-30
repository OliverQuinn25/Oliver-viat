# Controlo de Lavagem

App pessoal (PWA) para controlo diário de lavagem de carros em Portugal: entradas, orçamentos, saídas, histórico, cálculo/fecho, escala e administração. Usada sobretudo no telemóvel, publicada no GitHub Pages.

Responder sempre em português de Portugal, de forma simples.

## Ficheiros
- `index.html`: toda a app (HTML, CSS e JavaScript num só ficheiro)
- `sw.js`: funcionamento offline e atualizações
- `.nojekyll`: manter na raiz (o GitHub Pages não processa com Jekyll; o upload pelo site pode não o enviar)
- `manifest.webmanifest`, `assets/`: instalação no telemóvel, ícones, logótipo e fundo (caminhos sempre relativos, sem `/` inicial)
- `vendor/`: bibliotecas locais (Dexie, JSZip, Tesseract, fontes); não editar

Não há compilação nem dependências para instalar. Para testar: `python3 -m http.server` na raiz.

## Regras
- Tudo local e offline: dados e fotos ficam no aparelho (Dexie/IndexedDB e localStorage). Sem nuvem, sem envio para servidores e sem carregar nada de CDNs.
- Nunca apagar nem partir dados existentes. Mudanças na base de dados têm de abrir os registos antigos.
- Manter intacto o que já funciona; mudar só o que foi pedido.
- Interface compacta, botões grandes, preenchimento rápido, sem deslocamento horizontal. Funcionar nos temas escuro e Exterior.
- Moeda em EUR; pagamentos: MB WAY e dinheiro (registos antigos de cartão/transferência continuam a abrir).
- O repositório é público: nunca escrever aqui PINs, dados de clientes, matrículas reais ou cópias de segurança.

## Em cada nova versão
1. Acrescentar a versão no topo das novidades, em `index.html` (lista com `{v:'v3.x', d:..., itens:[...]}`).
2. Aumentar `VERSAO` em `sw.js` (por exemplo `lavagem-v38` para `lavagem-v39`); sem isto os telemóveis não recebem a atualização.
3. Se houver ficheiros novos, juntá-los à lista `CASA` em `sw.js`.
4. Testar a abertura da app e o fluxo alterado em ecrã de telemóvel.
5. Trabalhar num ramo e juntar a `main` só com aprovação: `main` é a app em uso.
