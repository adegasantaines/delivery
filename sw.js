const CACHE='adega-santa-ines-v3-45';

// Instalação leve: não depende de baixar uma lista enorme de imagens para ativar.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('adega-santa-ines-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;

  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      try{
        const network=await fetch(req);
        if(!network.ok)return network;
        let html=await network.text();


        // Exibe a fotografia REAL das embalagens ZGY enviada para o catálogo.
        const zgyImageHtml = '<section class="asi-zgy-photo" id="asi-zgy-photo"><img src="./assets/zgy-produtos-reais.jpg" alt="Embalagens reais ZGY em vários sabores" loading="eager" decoding="async"><div class="asi-zgy-photo-copy"><strong>ZGY ESSÊNCIAS</strong><span>10 sabores para escolher · R$ 10,00 cada</span><button type="button" id="asi-zgy-photo-open">VER SABORES</button></div></section>';
        const zgyImageCss = '<style id="asi-zgy-photo-style">.asi-zgy-photo{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(180px,.75fr);align-items:center;gap:16px;box-sizing:border-box;margin:16px 0 20px;padding:12px;border:1px solid #e5d7b8;border-radius:17px;background:linear-gradient(120deg,#fff,#faf7ef);box-shadow:0 5px 18px #30230d0a;overflow:hidden}.asi-zgy-photo>img{display:block;width:100%;max-height:220px;object-fit:contain;background:#fff;border-radius:11px}.asi-zgy-photo-copy{display:flex;flex-direction:column;align-items:flex-start;gap:9px;padding:8px}.asi-zgy-photo-copy strong{font-size:clamp(19px,3vw,27px);font-weight:900;letter-spacing:-.6px;color:#27241f}.asi-zgy-photo-copy span{font-size:13px;line-height:1.4;color:#74664d}.asi-zgy-photo-copy button{padding:11px 16px;border:0;border-radius:10px;background:#e9b52d;color:#281e0c;font-weight:850;font-size:12px}.chip-essencias{border-color:#d6a447!important;background:#fff2cc!important;color:#68430a!important;font-weight:900!important;box-shadow:0 0 0 1px #d5a54855,0 4px 14px #c28c2c22!important}@media(max-width:600px){.asi-zgy-photo{grid-template-columns:1fr;gap:7px;margin:12px 0 16px;padding:8px}.asi-zgy-photo>img{max-height:160px}.asi-zgy-photo-copy{display:grid;grid-template-columns:1fr auto;align-items:center;gap:5px 8px;padding:4px}.asi-zgy-photo-copy strong{font-size:18px}.asi-zgy-photo-copy span{font-size:11px}.asi-zgy-photo-copy button{grid-column:2;grid-row:1/3;padding:10px 12px}}</style>';
        if(!html.includes('id="asi-zgy-photo"')) {
          html=html.replace('</head>',zgyImageCss+'</head>');
          html=html.replace('</body>',zgyImageHtml+'<script>(function(){function bind(){var section=document.getElementById("asi-zgy-photo");var hero=document.querySelector("main .hero");var info=document.querySelector("main .info-strip");if(section&&hero&&section.parentNode!==hero.parentNode)hero.insertAdjacentElement("afterend",section);var btn=document.getElementById("asi-zgy-photo-open");if(btn&&!btn.dataset.bound){btn.dataset.bound="1";btn.addEventListener("click",function(){var chip=[...document.querySelectorAll("#chips .chip")].find(function(x){return x.textContent.trim()==="Essências"});if(chip)chip.click();else document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"});});}var old=document.getElementById("asi-zgy-showcase");if(old)old.remove();}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind,{once:true});else bind();setTimeout(bind,700);})();</script></body>');
        }
        // Destaque ZGY + categorias e ranking por vendas reais no catálogo.
        const featuredOld = "const featured=['p072','p067','p069','p075','p035','p036','p038','p001','p049','p056']";
        const featuredNew = "const featured=['COCA-2L','p134','pgc01','p072','p062','p073','p068','P049','p067','p009']";
        html = html.replace(featuredOld, featuredNew);
        const catsOld = "const categories=['Todos','Combos','Cervejas','Fardos','Combos de whisky','Combos de gin','Whiskies','Gins','Licores e aperitivos','Refrigerantes','Energéticos','Ice e chopp de vinho','Cigarros','Tabacaria','Salgadinhos','Vinhos','Cachaças','Carvão e acessórios']";
        const catsNew = "const categories=['Todos','Essências','Combos','Cervejas','Fardos','Combos de whisky','Combos de gin','Whiskies','Gins','Licores e aperitivos','Refrigerantes','Energéticos','Ice e chopp de vinho','Cigarros','Tabacaria','Salgadinhos','Vinhos','Cachaças','Carvão e acessórios']";
        html = html.replace(catsOld, catsNew);
        const zgyShowcase = `<style id="asi-zgy-showcase-style">
          .asi-zgy-showcase{display:flex;align-items:center;justify-content:space-between;gap:18px;margin:18px 0 22px;padding:clamp(18px,3vw,30px);border:1px solid #d7a64d;border-radius:22px;overflow:hidden;color:#fff;background:radial-gradient(ellipse at 80% 45%,#54206c 0%,#211025 48%,#100d12 100%);box-shadow:0 12px 30px #24132822}
          .asi-zgy-logo{display:block;flex:0 0 150px;width:150px;height:150px;object-fit:contain;filter:drop-shadow(0 5px 12px #0008)}.asi-zgy-copy{min-width:0;flex:1}.asi-zgy-kicker{display:inline-block;padding:5px 10px;border-radius:30px;background:#b92336;color:#fff;font-size:11px;font-weight:900;letter-spacing:1.5px}
          .asi-zgy-title{margin:10px 0 4px;color:#fff;font-size:clamp(26px,5vw,46px);font-weight:950;letter-spacing:-1.5px;line-height:1}
          .asi-zgy-title em{color:#f3c45c;font-style:normal}.asi-zgy-sub{margin:8px 0;color:#f3e9f2;font-size:14px}
          .asi-zgy-flavors{margin:10px 0;color:#f5d98c;font-size:12px;line-height:1.65}
          .asi-zgy-price{flex:0 0 auto;text-align:center;padding:14px 18px;border:2px solid #f3cb68;border-radius:16px;background:linear-gradient(140deg,#f5d477,#c78c2c);color:#26170b}
          .asi-zgy-price strong{display:block;font-size:clamp(25px,4vw,38px);font-weight:950;line-height:1}.asi-zgy-price small{font-size:10px;font-weight:900;letter-spacing:1px}
          .asi-zgy-cta{display:inline-flex;margin-top:8px;padding:10px 16px;border-radius:11px;background:#f4c85f;color:#241708;font-size:12px;font-weight:900;text-decoration:none}
          .asi-zgy-mark{display:block;margin-bottom:5px;color:#e7c36e;font-size:12px;font-weight:900;letter-spacing:2px}
          .chip-essencias{border-color:#d6a447!important;background:linear-gradient(135deg,#fff2cc,#f7e3b0)!important;color:#68430a!important;font-weight:900!important;box-shadow:0 0 0 1px #d5a54855,0 4px 14px #c28c2c22!important}
          @media(max-width:600px){.asi-zgy-logo{flex:0 0 92px;width:92px;height:92px;align-self:center}.asi-zgy-showcase{align-items:flex-start;flex-direction:column;gap:12px}.asi-zgy-price{align-self:stretch;display:flex;align-items:center;justify-content:space-between;padding:10px 15px}.asi-zgy-price strong{font-size:28px}.asi-zgy-flavors{font-size:11px}}
        </style><section class="asi-zgy-showcase" id="asi-zgy-showcase" aria-label="Destaque ZGY Essências"><div class="asi-zgy-copy"><span class="asi-zgy-mark">ADEGA SANTA INÊS</span><span class="asi-zgy-kicker">NOVIDADE NO CATÁLOGO</span><h2 class="asi-zgy-title">ZGY <em>ESSÊNCIAS</em></h2><p class="asi-zgy-sub">Diversos sabores para você escolher.</p><p class="asi-zgy-flavors">Frutas Roxas • Melancia • Tutti-Frutti • Cherry • Frutas Verdes<br>Frutas Amarelas • Uva • Jabuticaba • Manga Tropical • Morango com Laranja</p><button class="asi-zgy-cta" type="button" id="asi-zgy-open">VER ESSÊNCIAS ↗</button></div><div class="asi-zgy-price"><div><small>APENAS</small><strong>R$ 10,00</strong><small>CADA</small></div></div></section><script>(function(){function setup(){var hero=document.querySelector('main .hero');var banner=document.getElementById('asi-zgy-showcase');if(hero&&banner&&hero.nextElementSibling!==banner)hero.insertAdjacentElement('afterend',banner);if(banner&&!banner.querySelector('.asi-zgy-logo')){var originalLogo=document.querySelector('.hero-logo');if(originalLogo){var logo=originalLogo.cloneNode(true);logo.className='asi-zgy-logo';logo.alt='Logo Adega Santa Inês';banner.prepend(logo);}}var btn=document.getElementById('asi-zgy-open');if(btn&&!btn.dataset.bound){btn.dataset.bound='1';btn.addEventListener('click',function(){var chip=[...document.querySelectorAll('#chips .chip')].find(function(x){return x.textContent.trim()==='Essências'});if(chip)chip.click();else{document.getElementById('catalog')?.scrollIntoView({behavior:'smooth'});}});}var essence=[...document.querySelectorAll('#chips .chip')].find(function(x){return x.textContent.trim()==='Essências'});if(essence)essence.classList.add('chip-essencias');}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();setTimeout(setup,900);})();</script>`;
        if(!html.includes('asi-zgy-showcase')) html = html.replace('</body>', zgyShowcase+'</body>');

        // Destaque de entrega rápida e bebidas geladas na página inicial.
        const deliveryHighlight = '<style id="asi-delivery-highlight-style">.asi-delivery-highlight{display:flex;align-items:center;gap:13px;box-sizing:border-box;width:100%;margin:14px auto 18px;padding:15px 17px;border:1px solid #ead6a9;border-radius:17px;background:linear-gradient(110deg,#fff8e8,#fff);box-shadow:0 5px 18px #17221a0a;color:#28312b}.asi-delivery-highlight .asi-delivery-icon{flex:0 0 auto;font-size:29px}.asi-delivery-highlight strong{display:block;margin-bottom:3px;font-size:16px;line-height:1.25;color:#81590e}.asi-delivery-highlight span{display:block;font-size:13px;line-height:1.4;color:#59645d}@media(min-width:700px){.asi-delivery-highlight{max-width:1120px;padding:17px 20px}.asi-delivery-highlight strong{font-size:18px}}</style><section class="asi-delivery-highlight" aria-label="Prazo e qualidade da entrega"><div class="asi-delivery-icon" aria-hidden="true">🛵</div><div><strong>Entrega em 30 a 45 minutos!</strong><span>🧊 Sua bebida chega gelada, pronta para aproveitar!</span></div></section>';
        if (!html.includes('asi-delivery-highlight')) html=html.replace(/<main\\b[^>]*>/i, match=>match+deliveryHighlight);

        // Mantém o botão de envio do formulário. O checkout patch abaixo registra
        // o pedido no Supabase antes de navegar para o WhatsApp; substituir por link
        // direto ignora a gravação e impede o Gestão de receber a comanda.
        // Remove apenas o listener antigo de pressionar e segurar, preservando o botão.
        const holdStart="(function(){var b=$('send'),fill=b.querySelector('.hold-fill')";
        const holdEnd="})();";
        const hs=html.indexOf(holdStart);
        if(hs!==-1){
          const he=html.indexOf(holdEnd,hs);
          if(he!==-1)html=html.slice(0,hs)+html.slice(he+holdEnd.length);
        }

        // Mantém a ordem original de categorias e produtos da página principal.



        // Catálogo premium: enquadramento proporcional, modal compacto e imagens por categoria.
        const premiumStyle = '<style id="asi-premium-catalog">.product-photo{height:166px;background:#f1f3f0}.product-photo img{width:100%;height:100%;object-fit:contain!important;object-position:center;padding:10px 18px}.product-photo.photo-tall img{padding:5px 25px}.product-photo.photo-wide img{padding:15px 7px}.chips{display:flex;flex-wrap:wrap;align-items:center;gap:8px;overflow:visible;position:static;padding:14px 0 18px}.chip{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;min-height:40px;padding:9px 16px;border:1px solid #e1e5e1;border-radius:999px;background:#fff;color:#4b5352;text-align:center;font-size:13px;font-weight:650;line-height:1.2;box-shadow:none;cursor:pointer}.chip.active{background:#fff7df;border-color:#dba84b;color:#754b08}#productDialog{width:min(520px,calc(100vw - 28px));max-width:520px;max-height:82vh;padding:0;border:1px solid #e6e2d9;border-radius:22px;background:#fff;color:#252525;box-shadow:0 24px 80px #0005;overflow:hidden}#productDialog::backdrop{background:#1119;backdrop-filter:blur(4px)}.product-dialog-head{display:flex;justify-content:flex-end;padding:10px 12px 0}.product-dialog-photo{height:min(36vh,280px);min-height:185px;display:grid;place-items:center;background:linear-gradient(145deg,#f7f8f5,#ecefea);padding:14px 28px}.product-dialog-photo img{width:100%;height:100%;object-fit:contain;object-position:center}.product-dialog-body{padding:14px 20px 20px}.product-dialog-body h2{margin:5px 0 7px;font-size:24px;line-height:1.15}.product-dialog-body p{margin:0 0 12px;color:#777;font-size:13px}.product-dialog-price{font-size:25px;font-weight:850;color:#986400;margin:10px 0 16px}@media(max-width:700px){.chips{display:flex;flex-wrap:wrap;gap:7px}.chip{min-height:38px;padding:8px 12px;font-size:12px}.product-photo{height:150px}}</style>';
        if(!html.includes('asi-premium-catalog')) html=html.replace('</head>',premiumStyle+'</head>');

        const productDialog = '<dialog id="productDialog"><div class="product-dialog-head"><button class="iconbtn close" aria-label="Fechar">×</button></div><div class="product-dialog-photo"><img id="productDialogImage" alt=""></div><div class="product-dialog-body"><span class="eyebrow" id="productDialogCategory"></span><h2 id="productDialogName"></h2><p id="productDialogDetail"></p><div class="product-dialog-price" id="productDialogPrice"></div><button class="gold wide" id="productDialogAdd">Adicionar à sacola</button></div></dialog>';
        if(!html.includes('id="productDialog"')) html=html.replace('<dialog id="cartDialog">',productDialog+'<dialog id="cartDialog">');

        const detailFunction = "function openProductDialog(p){const url=p.image||p.fallbackImage||(S.externalImages?p.referenceImage:'');$('productDialogImage').src=url||'';$('productDialogImage').alt=p.name;$('productDialogCategory').textContent=p.category||'Produto';$('productDialogName').textContent=p.name;$('productDialogDetail').textContent=[p.variant,p.detail].filter(Boolean).join(' · ');$('productDialogPrice').textContent=p.price===null?'Preço a definir':money(p.price);$('productDialogAdd').disabled=!active(p)||!S.acceptingOrders;$('productDialogAdd').onclick=()=>{if(!active(p)||!S.acceptingOrders)return;setQty(p.id,(Number(cart[p.id])||0)+1);toast('Adicionado à sacola');$('productDialog').close()};show('productDialog')}";
        if(!html.includes('function openProductDialog')) html=html.replace('function renderCart(){',detailFunction+'\nfunction renderCart(){');

        const oldChips = "function renderChips(){const n=$('chips');n.replaceChildren();for(const c of categories){if(c!=='Todos'&&!all.some(p=>p.category===c&&visible(p)))continue;const b=el('button','chip'+(category===c?' active':'')+(c==='Essências'?' chip-essencias':''),c);b.type='button';b.setAttribute('aria-pressed',String(category===c));b.onclick=()=>selectCat(c);n.append(b)}}";
        const newChips = "function renderChips(){const n=$('chips');n.replaceChildren();for(const c of categories){if(c!=='Todos'&&!all.some(p=>p.category===c&&visible(p)))continue;const b=el('button','chip'+(category===c?' active':''),c);b.type='button';b.setAttribute('aria-pressed',String(category===c));b.onclick=()=>selectCat(c);n.append(b)}}";
        if(html.includes(oldChips)) html=html.replace(oldChips,newChips);

        html=html.replace("card.append(photo,body);update();frag.append(card)",
          "card.append(photo,body);photo.tabIndex=0;photo.setAttribute('role','button');photo.setAttribute('aria-label','Ver detalhes de '+p.name);photo.onclick=()=>openProductDialog(p);photo.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProductDialog(p)}};update();frag.append(card)");

        // Preserva as fotos originais já cadastradas quando o endpoint remoto retorna produtos sem imagem.
        html=html.replace("all=data;renderChips();renderProducts();updateCart()",
          "const previous=all;all=data.map(p=>{const match=previous.find(x=>String(x.name||'').trim().toLowerCase()===String(p.name||'').trim().toLowerCase()&&String(x.detail||'').trim().toLowerCase()===String(p.detail||'').trim().toLowerCase());return {...p,image:p.image||match?.image||match?.fallbackImage||'',fallbackImage:p.fallbackImage||match?.fallbackImage||''}});renderChips();renderProducts();updateCart()");

        // Checkout: pagamento por modalidade, taxa de serviço e mensagem legível.
        html=html.replace(
          '<div class="choices payment"><label><input type="radio" name="payment" value="Pix" checked> Pix</label><label><input type="radio" name="payment" value="Débito"> Débito</label><label><input type="radio" name="payment" value="Crédito"> Crédito</label></div>',
          '<div class="choices payment"><label><input type="radio" name="payment" value="Pix" checked> Pix antecipado</label><label><input type="radio" name="payment" value="Débito"> Débito</label><label><input type="radio" name="payment" value="Crédito"> Crédito</label><label><input type="radio" name="payment" value="Dinheiro"> Dinheiro</label></div>'
        );
        html=html.replace(
          '<div class="total-line"><span>Entrega</span><b id="fee"></b></div>',
          '<div class="total-line"><span>Entrega</span><b id="fee"></b></div><div class="total-line"><span>Taxa de serviço</span><b id="serviceFee"></b></div>'
        );
        html=html.replace(
          '<div id="pixInfo" class="notice"></div>',
          '<div id="pixInfo" class="notice"></div><label id="changeField" hidden>Troco para quanto? (opcional)<input id="changeFor" inputmode="decimal" placeholder="Ex.: 200,00" maxlength="12"></label>'
        );
        const checkoutPatch = String.raw`<script>
(function(){
  const $=id=>document.getElementById(id);
  const money=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const deliveryAmount=()=>document.querySelector('input[name=mode]:checked')?.value==='Entrega'?Number(window.STORE.deliveryFee||0):0;
  const serviceAmount=()=>0.99;
  window.fee=()=>deliveryAmount()+serviceAmount();
  window.updateCheckout=function(){
    const delivery=document.querySelector('input[name=mode]:checked')?.value==='Entrega';
    const pay=document.querySelector('input[name=payment]:checked')?.value||'Pix';
    const hasAlcohol=window.entries().some(([p])=>p.alcohol!==false&&!['Refrigerantes','Energéticos'].includes(p.category));
    $('addressFields').hidden=!delivery;
    for(const id of ['street','number','district','city'])$(id).required=delivery;
    $('checkoutSubtotal').textContent=money(window.total());
    $('fee').textContent=money(deliveryAmount());
    $('serviceFee').textContent=money(serviceAmount());
    $('finalTotal').textContent=money(window.total()+deliveryAmount()+serviceAmount());
    $('prepCheckout').textContent='Prazo de separação e entrega confirmado pela adega no WhatsApp.';
    $('ageCheck').hidden=!hasAlcohol;
    $('adult').required=hasAlcohol;
    $('changeField').hidden=pay!=='Dinheiro';
    $('changeFor').required=false;
    let instruction='';
    if(pay==='Pix') instruction='Pix antecipado obrigatório para retirada e entrega. O QR Code e o código Pix aparecem antes de abrir o WhatsApp.';
    else if(pay==='Débito'||pay==='Crédito') instruction=delivery?'Pagamento na entrega: o motoboy levará a máquina de cartão.':'Pagamento com cartão no balcão, no momento da retirada.';
    else instruction=delivery?'Pagamento em dinheiro na entrega. Informe abaixo se precisa de troco.':'Pagamento em dinheiro no balcão, na retirada. Informe abaixo se precisa de troco.';
    $('pixInfo').textContent=instruction;
    $('send').setAttribute('aria-disabled',String(!window.STORE.acceptingOrders||!window.count()));
  };
  window.buildMessage=function(){
    const delivery=document.querySelector('input[name=mode]:checked')?.value==='Entrega';
    const pay=document.querySelector('input[name=payment]:checked')?.value||'Pix';
    const lines=['*NOVO PEDIDO — ADEGA SANTA INÊS*','','*DADOS DO CLIENTE*','Nome: '+$('customer').value.trim(),'Modalidade: '+(delivery?'Entrega':'Retirada')];
    if(delivery) lines.push('Endereço: '+$('street').value.trim()+', '+$('number').value.trim(),'Bairro: '+$('district').value.trim(),'Cidade/UF: '+$('city').value.trim(),'CEP: '+($('cep').value.trim()||'Não informado'),'Complemento: '+($('extra').value.trim()||'Não informado'));
    lines.push('','*PRODUTOS*');
    for(const [p,q] of window.entries()){
      const details=[p.variant,p.detail||p.category,p.opt].filter(Boolean).join(' — ');
      lines.push('• '+q+'x '+p.name+(details?' ('+details+')':'')+' — '+money(p.price*q));
    }
    const deliveryFee=deliveryAmount(), serviceFee=serviceAmount(), subtotal=window.total();
    lines.push('','*RESUMO*','Subtotal dos produtos: '+money(subtotal),'Taxa de entrega: '+money(deliveryFee),'Taxa de serviço: '+money(serviceFee),'*TOTAL: '+money(subtotal+deliveryFee+serviceFee)+'*','','*PAGAMENTO*');
    if(pay==='Pix') lines.push('Forma: Pix antecipado','Aguardando pagamento e envio do comprovante nesta conversa.');
    else if(pay==='Débito') lines.push('Forma: Cartão de débito',delivery?'Pagamento na entrega; o motoboy levará a máquina.':'Pagamento no balcão, na retirada.');
    else if(pay==='Crédito') lines.push('Forma: Cartão de crédito',delivery?'Pagamento na entrega; o motoboy levará a máquina.':'Pagamento no balcão, na retirada.');
    else {
      lines.push('Forma: Dinheiro',delivery?'Pagamento em dinheiro na entrega.':'Pagamento em dinheiro no balcão, na retirada.');
      const change=$('changeFor').value.trim();
      lines.push(change?'Troco para: R$ '+change:'Troco: não informado / não necessário');
    }
    if($('notes').value.trim()) lines.push('','Observações: '+$('notes').value.trim());
    if(window.entries().some(([p])=>p.variantPricePending)) lines.push('','Atenção: sabores e preços sujeitos à confirmação pela adega.');
    if(window.entries().some(([p])=>p.review)) lines.push('','Atenção: confirmar composição dos combos / quantidade dos fardos com a adega.');
    if(hasAlcohol()) lines.push('','Cliente confirma ter 18 anos ou mais.');
    lines.push('','Por favor, confirme a disponibilidade dos itens e o prazo. Obrigado!');
    return lines.join('\n');
  };
  // Pós-venda: confirmação exibida quando o cliente retorna do WhatsApp.
  function showThankYou(){
    let panel=document.getElementById('asi-thank-you');
    if(!panel){
      panel=document.createElement('section');panel.id='asi-thank-you';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','asi-thank-title');
      panel.style.cssText='position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:22px;background:rgba(20,27,23,.72);backdrop-filter:blur(8px)';
      panel.innerHTML='<div style="width:min(100%,440px);box-sizing:border-box;padding:30px 24px;border-radius:22px;background:#fff;text-align:center;box-shadow:0 18px 60px #0004"><div aria-hidden="true" style="font-size:48px;line-height:1.2">✓</div><h2 id="asi-thank-title" style="margin:12px 0 8px;color:#202725;font-size:25px">Obrigado pelo pedido!</h2><p style="margin:0 0 22px;color:#59645d;line-height:1.55">Seu pedido foi encaminhado ao WhatsApp. A Adega Santa Inês confirmará a disponibilidade e o prazo por lá.</p><button type="button" id="asi-thank-home" class="gold wide" style="width:100%;min-height:48px">Voltar ao início</button></div>';
      document.body.append(panel);panel.querySelector('#asi-thank-home').addEventListener('click',()=>{panel.remove();window.scrollTo({top:0,behavior:'smooth'});});
    }
  }
  function checkThankYouReturn(){try{if(sessionStorage.getItem('asi_waiting_whatsapp_return')==='1'){sessionStorage.removeItem('asi_waiting_whatsapp_return');showThankYou();}}catch(_){}}
  window.addEventListener('pageshow',checkThankYouReturn);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkThankYouReturn();});

  window.renderQr=function(code){
    const box=$('pixQr'); box.innerHTML='';
    try{
      if(typeof window.LocalQRCode!=='function') throw new Error('Biblioteca de QR Code não carregada');
      const qr=new window.LocalQRCode(-1,window.LocalQRError.M);
      qr.addData(code); qr.make();
      const n=qr.getModuleCount(); let path='';
      for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(qr.isDark(y,x)) path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';
      box.innerHTML='<svg viewBox="0 '+0+' '+(n+8)+' '+(n+8)+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR Code Pix" style="display:block;width:min(260px,75vw);height:auto;background:#fff"><rect width="100%" height="100%" fill="#fff"/><path d="'+path+'" fill="#000"/></svg>';
      const hint=document.createElement('p'); hint.textContent='Escaneie o QR Code ou copie o código Pix abaixo.'; box.appendChild(hint);
    }catch(err){
      box.textContent='Não foi possível desenhar o QR Code neste aparelho. Use o código Pix Copia e Cola abaixo ou solicite a chave pelo WhatsApp.';
      $('pixCode').hidden=false;
    }
  };
  document.addEventListener('change',e=>{
    if(e.target.matches('input[name=mode],input[name=payment]')) window.updateCheckout();
  });
  // Registra primeiro no Supabase; somente depois encaminha ao WhatsApp.
  let submitting=false;
  async function registerOrder(){
    if(submitting)return;
    const form=$('checkout');
    if(!form.reportValidity())return;
    if(!window.count()||!window.STORE.acceptingOrders)return;
    if(window.total()<Number(window.STORE.minOrder||0)){window.toast('Pedido mínimo: '+money(window.STORE.minOrder));return;}
    const customer=$('customer').value.trim();
    const phone=String($('phone')?.value||'').replace(/\\D/g,'');
    const delivery=document.querySelector('input[name=mode]:checked')?.value==='Entrega';
    const payment=document.querySelector('input[name=payment]:checked')?.value||'Pix';
    const items=window.entries().map(([p,q])=>({sku:String(p.sku||p.id||''),variant:String(p.variant||p.detail||''),quantity:Number(q)}));
    if(!customer||phone.length<10||!items.length){window.toast('Confira nome, telefone e itens do pedido.');return;}
    const orderId=(crypto.randomUUID?crypto.randomUUID():('xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)})));
    const payload={
      external_order_id:orderId, customer_name:customer, customer_phone:phone,
      fulfillment_type:delivery?'entrega':'retirada',
      payment_method:payment, notes:$('notes').value.trim(),
      address:delivery?{street:$('street').value.trim(),number:$('number').value.trim(),district:$('district').value.trim(),city:$('city').value.trim(),cep:$('cep').value.trim(),extra:$('extra').value.trim()}:null,
      items
    };
    submitting=true;
    const button=$('send');button.disabled=true;
    try{
      const response=await fetch(window.DELIVERY_ORDERS_ENDPOINT,{
        method:'POST',mode:'cors',headers:{'Content-Type':'application/json','apikey':window.DELIVERY_PUBLIC_KEY},
        body:JSON.stringify(payload)
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok||!result.ok)throw new Error(result.error||'Não foi possível registrar o pedido no sistema.');
      const url='https://wa.me/'+window.STORE.whatsapp+'?text='+encodeURIComponent(window.buildMessage());
      window.asiPendingWhatsAppUrl=url;
      try{sessionStorage.setItem('asi_waiting_whatsapp_return','1')}catch(_){}
      if(payment==='Pix'&&typeof window.pixReady==='function'&&window.pixReady()){
        const amount=window.total()+deliveryAmount()+serviceAmount();
        const code=window.pixPayload(amount);
        $('pixCode').value=code;
        window.renderQr(code);
        if(typeof window.show==='function')window.show('pixDialog');
        else $('pixDialog').showModal();
      }else{
        window.location.href=url;
      }
    }catch(error){
      console.error('[Delivery] falha ao registrar pedido:',error);
      window.toast(error.message||'Falha ao registrar pedido. Tente novamente.');
      submitting=false;button.disabled=false;
    }
  }
  $('send').addEventListener('click',function(e){e.preventDefault();void registerOrder()});
  $('checkout').addEventListener('submit',function(e){e.preventDefault();e.stopImmediatePropagation();void registerOrder()},{capture:true});
  $('pixContinue').onclick=function(e){e.preventDefault();if(window.asiPendingWhatsAppUrl){try{sessionStorage.setItem('asi_waiting_whatsapp_return','1')}catch(_){}window.location.href=window.asiPendingWhatsAppUrl}else{window.toast('Finalize o registro do pedido antes de abrir o WhatsApp.')}};
  window.addEventListener('DOMContentLoaded',window.updateCheckout);
  window.updateCheckout();
})();
</script>`;
        html=html.replace('<button class="gold wide" id="pixContinue">Abrir WhatsApp e enviar comprovante ↗</button>','<a class="gold wide" id="pixContinue" href="https://wa.me/5511960186407" role="button" style="display:block;text-align:center;text-decoration:none">Abrir WhatsApp e enviar comprovante ↗</a>');
        html=html.replace('</body>',checkoutPatch+'</body>');

        const headers=new Headers(network.headers);
        headers.delete('content-length');
        headers.delete('content-encoding');
        const response=new Response(html,{status:network.status,statusText:network.statusText,headers});
        const cache=await caches.open(CACHE);
        await cache.put('index.html',response.clone());
        return response;
      }catch(err){
        const cached=await caches.match('index.html');
        if(cached)return cached;
        return new Response('Não foi possível carregar o Delivery. Verifique sua conexão e tente novamente.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
      }
    })());
    return;
  }

  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(async response=>{
    if(response.ok){const cache=await caches.open(CACHE);await cache.put(req,response.clone())}
    return response;
  })));
});
