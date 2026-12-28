# Revisão técnica — Delivery V3.8

## Inventário do ZIP recebido

- Aplicação estática/PWA, sem `package.json` ou etapa de build declarada.
- `index.html` contém o catálogo e os scripts do cliente.
- Produtos no catálogo incorporado: 179.
- Carrinho armazenado em `localStorage`.
- Checkout monta a mensagem e abre o WhatsApp.
- Consulta CEP via ViaCEP.
- Service worker faz cache de arquivos estáticos e páginas.

## Achados relevantes

1. `window.STORE.catalogEndpoint` está vazio. Não existe consulta ativa a catálogo remoto.
2. Há uma integração opcional `PDV.url` para `POST /api/pedidos-site`, mas a URL está vazia. Ela não conecta ao Supabase por si só.
3. A chamada opcional do PDV é fire-and-forget: o frontend não aguarda confirmação de gravação. Não deve ser tratada como registro garantido de pedido.
4. O catálogo tem produtos, mas não possui IDs UUID do banco atual; o catálogo usa IDs textuais como `p001`. Será necessária uma correspondência explícita entre `site_id` e `products.id` (ou tabela de mapeamento) no backend.
5. O banco confirmado não possui `customers`, `customer_addresses` ou `delivery_orders`.
6. Não é seguro ligar o frontend público diretamente a `sales` ou `stock_movements`. O servidor deve validar preço/estoque e registrar pedido e movimentação em transação.
7. `sw.js` pré-armazena catálogo e recursos estáticos. O identificador de cache foi atualizado para V3.8 para invalidar cache anterior após publicação.

## Alterações aplicadas

- Atualização do identificador de cache do service worker para `adega-santa-ines-v3-8`.
- README e LEIA-ME atualizados.
- Adicionado este relatório.
- Mantidos integralmente catálogo, imagens, preços, layout e lógica comercial.
- Nenhuma credencial ou integração de banco foi ativada.

## Validação e limites

- Verificada a estrutura do ZIP, os documentos e os scripts embutidos no HTML.
- Não há processo de build/teste automatizado declarado no repositório recebido.
- Não foi possível testar a publicação GitHub Pages ou uma API remota neste ambiente.
- Nenhuma alteração foi feita no Supabase.

## Próxima etapa

Antes de ativar integração, implementar e testar uma API/backend autenticado com:
- endpoint público de catálogo somente com campos publicáveis;
- endpoint de criação de pedido com validação de dados e idempotência;
- mapeamento dos IDs textuais do site para UUIDs do banco;
- validação transacional de estoque e preço;
- endpoint privado de status para a Gestão;
- política de cancelamento/estorno que reverta estoque uma única vez.

Não inserir `service_role`, senha PostgreSQL ou secret key no GitHub Pages.
