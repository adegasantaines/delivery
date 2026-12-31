# Domínio próprio — Adega Santa Inês

Domínio registrado: https://adegasantaines.com.br

## Plano de endereços
- Site principal: https://adegasantaines.com.br
- Delivery: https://delivery.adegasantaines.com.br
- Gestão: https://gestao.adegasantaines.com.br

## Hospedagem atual
O repositório delivery está publicado no GitHub Pages. O domínio personalizado do Delivery deve ser configurado como `delivery.adegasantaines.com.br` (CNAME) somente depois de cadastrar o registro DNS correspondente no provedor do domínio.

## DNS para GitHub Pages
No painel DNS do provedor, criar:
- Tipo: CNAME
- Nome/Host: delivery
- Destino/Valor: adegasantaines.github.io

Depois, em Settings → Pages do repositório `adegasantaines/delivery`, informar:
`delivery.adegasantaines.com.br`

O GitHub Pages deverá gerar/usar o arquivo CNAME na raiz. Ativar HTTPS quando o certificado estiver disponível.

## Importante sobre o Gestão
O repositório `gestao` usa Vite com `base: '/gestao/'` e PWA com escopo `/gestao/`, pois hoje é servido em `https://adegasantaines.github.io/gestao/`. Não mudar para domínio próprio até preparar e validar a configuração de build, rotas, manifest, service worker e URLs dos assets. Para usar `https://gestao.adegasantaines.com.br`, ajustar para raiz e configurar o subdomínio separadamente.

## Site principal
O domínio raiz `adegasantaines.com.br` pode apontar para uma página institucional própria. Não apontar o domínio raiz diretamente para o Delivery sem decidir antes qual página será a entrada oficial da marca.

## Checklist
- [ ] Confirmar provedor onde o domínio foi comprado.
- [ ] Criar registros DNS para domínio raiz, www, delivery e gestao conforme a hospedagem escolhida.
- [ ] Configurar domínio personalizado em cada serviço de hospedagem.
- [ ] Validar HTTPS, redirecionamento e funcionamento em celular.
- [ ] Atualizar links públicos, Instagram, Google Maps e WhatsApp somente após validação.
