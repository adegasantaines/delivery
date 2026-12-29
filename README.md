# Adega Santa Inês — Delivery

Aplicação web/PWA estática publicada no GitHub Pages. O catálogo combina os produtos e imagens locais com os dados comerciais retornados pela função pública `delivery-catalog` do Supabase.

## Publicação

O repositório é servido pelo GitHub Pages a partir da branch `main` e da raiz do projeto. O service worker usa o identificador de cache `adega-santa-ines-v3-16` para buscar a versão atualizada dos arquivos.

## Integração atual com a Gestão

- A função `delivery-catalog` consulta os produtos ativos no Supabase e devolve somente campos destinados ao catálogo público.
- Produtos com `active = false` não aparecem no Delivery.
- Produtos com `stock_control = true` só aparecem como disponíveis quando o saldo registrado é maior que zero. Com saldo zero, não podem ser adicionados à sacola.
- Produtos com `stock_control = false` continuam aceitando pedidos, mas mostram o aviso **“Disponibilidade a confirmar pela adega”**. A equipe precisa confirmar manualmente o saldo antes de aceitar o pedido. O checkout inclui essa pendência no texto encaminhado ao WhatsApp.
- As imagens e os detalhes comerciais locais são preservados e associados aos produtos pelo SKU.
- A chave pública usada no navegador é publishable. A chave `service_role` permanece somente no ambiente da Edge Function.

## Limite importante do fluxo de pedidos

O checkout ainda monta o pedido e abre o WhatsApp. **Ele não grava o pedido nas tabelas do Supabase nem baixa o estoque automaticamente.** A confirmação manual mencionada acima acontece pela equipe da adega no atendimento. A próxima integração necessária para automatizar esse processo é uma API autenticada/idempotente para registrar e acompanhar pedidos, recalcular preço e disponibilidade no servidor e definir a baixa de estoque de forma transacional.

Não conecte o navegador público diretamente às tabelas administrativas `sales` ou `stock_movements`.

## Arquivos importantes

- `index.html`: catálogo, carrinho, checkout e fluxo de WhatsApp.
- `delivery-sync.js`: consulta o catálogo ao vivo e associa os dados remotos às imagens/detalhes locais; exibe o aviso de conferência manual e sinaliza no texto do pedido os produtos que precisam de validação.
- `sw.js`: cache do aplicativo.
- `assets/imagens/`: imagens locais dos produtos.
- `docs/REVISAO-TECNICA-V3.8.md`: diagnóstico da revisão anterior, com atualização de status ao final.


## Integração de pedidos — V3.11

- O checkout solicita nome e telefone e registra o pedido na tabela `delivery_orders` por meio da Edge Function `delivery-orders` antes de abrir o WhatsApp.
- Os preços e produtos são recalculados no servidor a partir do catálogo da Gestão; valores enviados pelo navegador não são usados como preço oficial.
- A chave `service_role` permanece apenas no ambiente da Edge Function.
- A referência UUID do pedido é incluída na mensagem do WhatsApp para localizar o registro na Gestão.
- A taxa de entrega aplicada pelo endpoint é R$ 7,00, alinhada à configuração atual do site.
