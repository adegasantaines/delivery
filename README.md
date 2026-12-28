# Adega Santa Inês — Delivery

Aplicação web/PWA estática de catálogo e recebimento de pedidos pelo WhatsApp. Esta revisão é a **V3.8 (preparação técnica)**. O catálogo, preços, imagens, layout e fluxo atual do cliente foram preservados.

## Publicação no GitHub Pages

1. Extraia o ZIP.
2. Envie todo o conteúdo da pasta `delivey-main/` para a raiz (`/`) do repositório GitHub, sem enviar a pasta externa como subpasta.
3. Em **Settings → Pages**, confirme branch `main` e pasta `/(root)`.
4. Aguarde a publicação. O `sw.js` agora usa um identificador de cache novo (`adega-santa-ines-v3-8`) para solicitar os arquivos atualizados aos dispositivos.

## Estado confirmado nesta revisão

- Catálogo incorporado no `index.html` (179 registros no arquivo recebido; alguns podem representar variantes/SKUs distintos).
- Carrinho local no navegador.
- Checkout para entrega ou retirada.
- Consulta de CEP via ViaCEP.
- Montagem do pedido e abertura do WhatsApp.
- PWA com `manifest.webmanifest` e `sw.js`.
- Não há integração ativa com Supabase nem API de catálogo configurada.
- `window.STORE.catalogEndpoint` permanece vazio e reservado para futura API.
- Existe uma chamada opcional para `PDV.url` em `/api/pedidos-site`, mas `PDV.url` está vazio no código entregue; portanto, essa integração não está ativa. A chamada atual é assíncrona e não confirma ao cliente se o backend gravou o pedido.

## Configurações comerciais

O objeto `window.STORE` no primeiro script de `index.html` contém dados públicos da loja, taxa, pedido mínimo, área e configuração de pedidos. Confira esses valores antes de publicar. Não foram alterados nesta revisão.

## Segurança e integração futura

Este site é publicado como arquivos estáticos no GitHub Pages. Não coloque senha PostgreSQL, `service_role`, secret key ou credenciais administrativas no HTML, JavaScript, manifesto ou service worker.

A integração correta com a Gestão deve usar uma API/backend confiável. O navegador deve enviar somente IDs de produtos, quantidades, opções e dados necessários do cliente. O backend deve:
- buscar preço e disponibilidade diretamente no banco;
- recalcular subtotal, taxa e total;
- validar a área/modalidade de entrega;
- criar identificador idempotente e impedir pedidos duplicados;
- gravar o pedido com controle transacional;
- definir explicitamente quando debitar estoque, evitando baixa duplicada;
- manter o WhatsApp como canal de comunicação, sem tratá-lo como comprovante de gravação.

Não conecte o navegador diretamente às tabelas administrativas `sales` ou `stock_movements`.

## Arquivos importantes

- `index.html`: catálogo, carrinho, checkout e fluxo de WhatsApp.
- `assets/imagens/`: imagens de produtos.
- `manifest.webmanifest`: metadados PWA.
- `sw.js`: cache do aplicativo.
- `INTEGRACAO-FUTURA.md`: arquitetura proposta.
- `docs/REVISAO-TECNICA-V3.8.md`: diagnóstico desta revisão.
