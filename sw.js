const CACHE='adega-santa-ines-v3-32';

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

        // Destaque de entrega rápida e bebidas geladas na página inicial.
        const deliveryHighlight = '<style id="asi-delivery-highlight-style">.asi-delivery-highlight{display:flex;align-items:center;gap:13px;box-sizing:border-box;width:100%;margin:14px auto 18px;padding:15px 17px;border:1px solid #ead6a9;border-radius:17px;background:linear-gradient(110deg,#fff8e8,#fff);box-shadow:0 5px 18px #17221a0a;color:#28312b}.asi-delivery-highlight .asi-delivery-icon{flex:0 0 auto;font-size:29px}.asi-delivery-highlight strong{display:block;margin-bottom:3px;font-size:16px;line-height:1.25;color:#81590e}.asi-delivery-highlight span{display:block;font-size:13px;line-height:1.4;color:#59645d}@media(min-width:700px){.asi-delivery-highlight{max-width:1120px;padding:17px 20px}.asi-delivery-highlight strong{font-size:18px}}</style><section class="asi-delivery-highlight" aria-label="Prazo e qualidade da entrega"><div class="asi-delivery-icon" aria-hidden="true">🛵</div><div><strong>Entrega em 30 a 45 minutos!</strong><span>🧊 Sua bebida chega gelada, pronta para aproveitar!</span></div></section>';
        if (!html.includes('asi-delivery-highlight')) html=html.replace(/<main\\b[^>]*>/i, match=>match+deliveryHighlight);

        // Botão simples: a navegação para o WhatsApp acontece no próprio toque,
        // sem temporizador, animação ou requestAnimationFrame.
        html=html.replace(/<button type="button" class="gold wide hold" id="send"[^>]*>[\s\S]*?<\/button>/,
          '<a href="https://wa.me/5511960186407" class="gold wide" id="send" role="button" style="display:block;text-align:center;text-decoration:none">Enviar pedido pelo WhatsApp ↗</a>');

        // Remove o antigo listener que exigia segurar o botão por 900 ms.
        const holdStart="(function(){var b=$('send'),fill=b.querySelector('.hold-fill')";
        const holdEnd="})();";
        const hs=html.indexOf(holdStart);
        if(hs!==-1){
          const he=html.indexOf(holdEnd,hs);
          if(he!==-1)html=html.slice(0,hs)+html.slice(he+holdEnd.length);
        }

        // Ordem de categorias e destaques iniciais.
        html=html.replace("const categories=['Todos','Cervejas','Fardos','Combos de whisky','Combos de gin','Whiskies','Gins','Licores e aperitivos','Refrigerantes','Energéticos','Ice e chopp de vinho','Cigarros','Tabacaria','Salgadinhos','Vinhos','Cachaças','Carvão e acessórios'];",
          "const categories=['Todos','Combos de whisky','Combos de gin','Carvão e acessórios','Cervejas','Fardos','Whiskies','Gins','Licores e aperitivos','Refrigerantes','Energéticos','Ice e chopp de vinho','Cigarros','Tabacaria','Salgadinhos','Vinhos','Cachaças'];");
        html=html.replace("const featured=['p072','p067','p069','p075','p035','p036','p038','p001','p049','p056'];",
          "const featured=['p075','p076','p077','p078','p079','p080','p081','p082','p083','p090','p091','p092','p093','p094','p095','pgc01','pgc02','pgc03','pgc04','pgc05','pgc06','pgc07','p124','p125','p126','p127','p035','p036','p038','p001','p049','p056'];");



        // Catálogo premium: enquadramento proporcional, modal compacto e imagens por categoria.
        const premiumStyle = '<style id="asi-premium-catalog">.product-photo{height:166px;background:#f1f3f0}.product-photo img{width:100%;height:100%;object-fit:contain!important;object-position:center;padding:10px 18px}.product-photo.photo-tall img{padding:5px 25px}.product-photo.photo-wide img{padding:15px 7px}.chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:10px;overflow:visible;position:static;padding:14px 0 18px}.chip{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;white-space:normal;min-height:112px;padding:8px;border-radius:14px;text-align:center;font-size:11px;line-height:1.2;box-shadow:0 3px 12px #00000008}.chip img{display:block;width:100%;height:68px;object-fit:contain;border-radius:9px;background:#f1f3f0;padding:4px}.chip.active{background:#fff7df;border-color:#dba84b;color:#754b08}#productDialog{width:min(520px,calc(100vw - 28px));max-width:520px;max-height:82vh;padding:0;border:1px solid #e6e2d9;border-radius:22px;background:#fff;color:#252525;box-shadow:0 24px 80px #0005;overflow:hidden}#productDialog::backdrop{background:#1119;backdrop-filter:blur(4px)}.product-dialog-head{display:flex;justify-content:flex-end;padding:10px 12px 0}.product-dialog-photo{height:min(36vh,280px);min-height:185px;display:grid;place-items:center;background:linear-gradient(145deg,#f7f8f5,#ecefea);padding:14px 28px}.product-dialog-photo img{width:100%;height:100%;object-fit:contain;object-position:center}.product-dialog-body{padding:14px 20px 20px}.product-dialog-body h2{margin:5px 0 7px;font-size:24px;line-height:1.15}.product-dialog-body p{margin:0 0 12px;color:#777;font-size:13px}.product-dialog-price{font-size:25px;font-weight:850;color:#986400;margin:10px 0 16px}@media(max-width:700px){.chips{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.chip{min-height:100px;padding:7px 5px}.chip img{height:60px}.product-photo{height:150px}}</style>';
        if(!html.includes('asi-premium-catalog')) html=html.replace('</head>',premiumStyle+'</head>');

        const productDialog = '<dialog id="productDialog"><div class="product-dialog-head"><button class="iconbtn close" aria-label="Fechar">×</button></div><div class="product-dialog-photo"><img id="productDialogImage" alt=""></div><div class="product-dialog-body"><span class="eyebrow" id="productDialogCategory"></span><h2 id="productDialogName"></h2><p id="productDialogDetail"></p><div class="product-dialog-price" id="productDialogPrice"></div><button class="gold wide" id="productDialogAdd">Adicionar à sacola</button></div></dialog>';
        if(!html.includes('id="productDialog"')) html=html.replace('<dialog id="cartDialog">',productDialog+'<dialog id="cartDialog">');

        const detailFunction = "function openProductDialog(p){const url=p.image||p.fallbackImage||(S.externalImages?p.referenceImage:'');$('productDialogImage').src=url||'';$('productDialogImage').alt=p.name;$('productDialogCategory').textContent=p.category||'Produto';$('productDialogName').textContent=p.name;$('productDialogDetail').textContent=[p.variant,p.detail].filter(Boolean).join(' · ');$('productDialogPrice').textContent=p.price===null?'Preço a definir':money(p.price);$('productDialogAdd').disabled=!active(p)||!S.acceptingOrders;$('productDialogAdd').onclick=()=>{if(!active(p)||!S.acceptingOrders)return;setQty(p.id,(Number(cart[p.id])||0)+1);toast('Adicionado à sacola');$('productDialog').close()};show('productDialog')}";
        if(!html.includes('function openProductDialog')) html=html.replace('function renderCart(){',detailFunction+'\\nfunction renderCart(){');

        const oldChips = "function renderChips(){const n=$('chips');n.replaceChildren();for(const c of categories){if(c!=='Todos'&&!all.some(p=>p.category===c&&visible(p)))continue;const b=el('button','chip'+(category===c?' active':''),c);b.type='button';b.setAttribute('aria-pressed',String(category===c));b.onclick=()=>selectCat(c);n.append(b)}}";
        const newChips = "function renderChips(){const n=$('chips');n.replaceChildren();for(const c of categories){if(c!=='Todos'&&!all.some(p=>p.category===c&&visible(p)))continue;const p=all.find(x=>visible(x)&&x.category===c&&(x.image||x.fallbackImage||x.referenceImage));const b=el('button','chip'+(category===c?' active':''));b.type='button';b.setAttribute('aria-pressed',String(category===c));const img=el('img');img.alt='';img.loading='lazy';img.decoding='async';const chosen=p||all.find(x=>visible(x)&&(x.image||x.fallbackImage));img.src=c==='Todos'?(chosen?.image||chosen?.fallbackImage||''):(p?.image||p?.fallbackImage||p?.referenceImage||'');if(img.src)b.append(img);b.append(el('span','',c));b.onclick=()=>selectCat(c);n.append(b)}}";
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
  // No iPhone, processa o toque diretamente no botão em vez de depender do submit do formulário.
  $('send').addEventListener('click',function(e){
    const form=$('checkout');
    if(!form.reportValidity()){e.preventDefault();return;}
    if(!window.count()||!window.STORE.acceptingOrders){e.preventDefault();return;}
    if(window.total()<Number(window.STORE.minOrder||0)){e.preventDefault();window.toast('Pedido mínimo: '+money(window.STORE.minOrder));return;}
    window.enviarPDV();
    const url='https://wa.me/'+window.STORE.whatsapp+'?text='+encodeURIComponent(window.buildMessage());
    this.href=url;
    try{sessionStorage.setItem('asi_waiting_whatsapp_return','1');}catch(_){}
    if(document.querySelector('input[name=payment]:checked')?.value==='Pix'&&window.pixReady()){
      e.preventDefault();
      try{
        const code=window.pixPayload(window.total()+window.fee());
        $('pixCode').value=code;
        window.renderQr(code);
        window.pendingUrl=url;
        window.show('pixDialog');
        return;
      }catch(err){
        window.toast('Não foi possível montar o QR Code. O pedido será aberto no WhatsApp para combinar o Pix.');
        // O href já contém o pedido completo; deixa o navegador seguir o link.
      }
    }
  });
  $('pixContinue').addEventListener('click',function(){
    this.href=window.pendingUrl||'https://wa.me/'+window.STORE.whatsapp;
    try{sessionStorage.setItem('asi_waiting_whatsapp_return','1');}catch(_){}
  });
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
