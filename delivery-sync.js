/* Integração do catálogo da Gestão com o Delivery.
   A chave abaixo é publishable (pública); nunca coloque service_role neste arquivo. */
(() => {
  'use strict';

  // Microinterações leves para uma experiência mais fluida no celular e desktop.
  const motionStyle = document.createElement('style');
  motionStyle.textContent = `
    :root{scroll-behavior:smooth}
    button,.chip,.product,.suggestion-card,.cartbar,.bottom button{transition:transform .16s ease,box-shadow .2s ease,background-color .18s ease,border-color .18s ease,opacity .18s ease}
    button:not(:disabled):active,.chip:active,.suggestion-card:active{transform:scale(.97)}
    button:disabled{cursor:not-allowed;opacity:.58}
    :where(button,a,input,select,textarea,[tabindex]):focus-visible{outline:3px solid #e9b12b!important;outline-offset:3px}
    .product:hover,.suggestion-card:hover{transform:translateY(-2px);box-shadow:0 10px 24px #17221a15}
    .chip{transition:transform .16s ease,background-color .2s ease,border-color .2s ease,box-shadow .2s ease}
    .detail-sheet[open],.asi-product-sheet[open]{animation:asi-sheet-in .24s cubic-bezier(.2,.75,.25,1) both}
    .detail-sheet::backdrop,.asi-product-sheet::backdrop{animation:asi-backdrop-in .2s ease both}
    @keyframes asi-sheet-in{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
    @keyframes asi-backdrop-in{from{opacity:0}to{opacity:1}}
    .cartbar{animation:asi-cart-in .22s ease both}
    @keyframes asi-cart-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
    .bottom button:focus-visible,.chip:focus-visible{outline-offset:2px}
    #toast{animation:asi-toast-in .22s cubic-bezier(.2,.75,.25,1) both;max-width:min(92vw,440px);text-align:center;line-height:1.4;border:1px solid #e4bd69}
    #toast:empty{animation:none}
    @keyframes asi-toast-in{from{opacity:0;transform:translate(-50%,10px) scale(.97)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
    @media(max-width:600px){#toast{bottom:calc(94px + env(safe-area-inset-bottom));font-size:13px;padding:12px 16px}}

    @media(prefers-reduced-motion:reduce){:root{scroll-behavior:auto}*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}}
  `;
  document.head.append(motionStyle);

  const STORE = window.STORE;
  const LOCAL = Array.isArray(window.CATALOG) ? window.CATALOG : [];
  const SUPABASE_URL = 'https://grxznjgqayvndovikjwj.supabase.co';
  const PUBLISHABLE_KEY = 'sb_publishable_hbb6vOigH_eiMBlUxTw0_w_JRs-2jhO';
  if (!STORE) {
    console.error('[Delivery] window.STORE não foi inicializado antes de delivery-sync.js.');
    return;
  }


  // Repaginação visual do catálogo e categorias com miniaturas dos próprios produtos.
  const redesign = document.createElement('style');
  redesign.textContent = `
    :root{color-scheme:light;--bg:#f5f6f4;--panel:#fff;--line:#e6e9e5;--gold:#e6ad27;--text:#252a2b;--muted:#727b7b}
    body{background:#f5f6f4;color:#252a2b;font-family:Inter,'Segoe UI',sans-serif;line-height:1.5}
    .header{background:rgba(255,255,255,.96);border-bottom:1px solid #e7e9e5;box-shadow:0 3px 18px #17221a0a}
    .brand b{font-family:Manrope,Inter,sans-serif;font-size:20px;color:#252a2b}
    .brand small{color:#a77512}
    main{max-width:1240px;padding-left:22px;padding-right:22px}
    .hero{min-height:250px;margin-top:18px;border:0;border-radius:22px;background:radial-gradient(ellipse at 82% 30%,#6d4b1c 0,transparent 48%),linear-gradient(115deg,#211a10,#100e0b 76%);box-shadow:0 12px 35px #30210d16}
    .hero h1{font-family:Manrope,Inter,sans-serif;font-weight:800;letter-spacing:-1.8px}
    .hero p{font-size:15px;line-height:1.55}
    .info-strip{background:#fff;border:1px solid #e7e9e5;border-radius:16px;box-shadow:0 5px 18px #26332208}
    .info-strip b{font-size:14px;color:#94650d}.info-strip small{font-size:12px;color:#687171}
    .section-head h2{font-family:Manrope,Inter,sans-serif;font-size:25px;letter-spacing:-.7px;color:#252a2b}
    .search{background:#fff;border:1px solid #e1e5e1;color:#65706f;box-shadow:0 3px 12px #26332208}
    .search input{color:#252a2b;font-size:15px}
    .chips{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:15px 0 19px;position:relative;top:auto;background:transparent;overflow:visible}
    .chip{appearance:none;display:inline-flex;align-items:center;justify-content:center;min-width:0;min-height:40px;padding:9px 16px;border:1px solid #e1e5e1;border-radius:999px;background:#fff;color:#4b5352;font-size:13px;font-weight:650;white-space:nowrap;line-height:1.2;text-align:center;cursor:pointer}
    .chip-visual{display:grid;place-items:center;width:100%;height:82px;overflow:hidden;border-radius:14px;background:linear-gradient(145deg,#f0f2ef,#e9ede8);font-size:32px}
    .chip-visual img{width:100%;height:100%;object-fit:contain;padding:7px}
    .chip-label{display:block;min-height:32px;padding:0 3px}
    .chip.active{border-color:#e9b52d;background:#fff8e8;color:#805600;box-shadow:0 0 0 1px #e9b52d inset}
    .chip.active .chip-visual{background:#fff0c9}
    .products{grid-template-columns:repeat(4,minmax(0,1fr));gap:15px}
    .product{background:#fff;border:1px solid #e7e9e5;border-radius:16px;box-shadow:0 4px 14px #26332208;transition:transform .18s ease,box-shadow .18s ease}
    .product:hover{transform:translateY(-2px);box-shadow:0 10px 24px #26332212}
    .product-photo{height:175px;background:linear-gradient(145deg,#f2f4f1,#e9ede8)}
    .product-body{padding:14px}.product h3{font-size:15px;line-height:1.35;color:#292f2e}
    .detail{font-size:12px;color:#747d7a;line-height:1.45}.price{font-size:19px;color:#9a690d}
    .add{background:#e9b12b;color:#302108;width:44px;height:44px}
    .bottom{background:rgba(255,255,255,.97);border-top:1px solid #e4e8e3;box-shadow:0 -5px 24px #17221a0c}
    .bottom button{color:#5e6765;font-size:12px;font-weight:650}.bottom button:first-child{color:#95640b}
    .cartbar{background:#fff;border-color:#e7bd64;box-shadow:0 12px 35px #18201820}
    .cartbar small{color:#6c7472}.cartbar b{color:#93620a}
    dialog{background:#fff;color:#252a2b;border-color:#e4e8e3}
    .dialog-head h2{font-family:Manrope,Inter,sans-serif;color:#252a2b}
    .cart-item{border-color:#e8ebe7}.qty button{background:#fff7e7;border-color:#ead7ad;color:#855b0d}
    form input:not([type=radio],[type=checkbox]),form textarea,dialog textarea{background:#fff;border-color:#dce2dc;color:#252a2b}
    .choices label{background:#f7f8f6;border-color:#dce2dc;color:#424a48}
    .choices label:has(input:checked){border-color:#e4b43b;background:#fff6df;color:#684707}
    .notice{background:#fff7e6;border-color:#eed9a8;color:#73530f}
    .secondary{border-color:#dfc58f;color:#815b13}footer{color:#727b7b}
    @media(max-width:900px){.chips{grid-template-columns:repeat(6,minmax(0,1fr));gap:9px}.products{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:600px){main{padding-left:14px;padding-right:14px}.hero{min-height:245px;padding:23px 17px;border-radius:18px}.hero-text{max-width:245px}.hero h1{font-size:36px}.hero-logo{width:72%;right:-17%;opacity:.55}.chips{display:flex;flex-wrap:wrap;overflow:visible;gap:7px;padding:13px 1px 17px;scroll-snap-type:none}.chip{flex:0 0 auto;scroll-snap-align:none;font-size:12px;min-height:38px;padding:8px 12px}.products{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.product-photo{height:142px}.product-body{padding:11px}.product h3{font-size:13px}.price{font-size:17px}.feature{min-height:135px}.section-head h2{font-size:22px}}
  `;
  document.head.appendChild(redesign);
  // Categorias em botões de texto, sem miniaturas ou imagens decorativas.
  function decorateCategoryTiles(){
    const nav=document.getElementById('chips');
    if(!nav)return;
    nav.querySelectorAll('.chip').forEach(button=>{
      const label=button.querySelector('.chip-label');
      if(label)button.textContent=label.textContent.trim();
      button.removeAttribute('data-visual-ready');
    });
  }
  document.addEventListener('DOMContentLoaded',()=>{
    decorateCategoryTiles();
    const nav=document.getElementById('chips');
    if(nav)new MutationObserver(decorateCategoryTiles).observe(nav,{childList:true});
  });

  const endpoint = `${SUPABASE_URL}/functions/v1/delivery-catalog`;
  STORE.catalogEndpoint = endpoint;
  window.DELIVERY_ORDERS_ENDPOINT = `${SUPABASE_URL}/functions/v1/delivery-orders`;
  window.DELIVERY_PUBLIC_KEY = PUBLISHABLE_KEY;

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const requestUrl = typeof input === 'string' ? input : input?.url;
    if (!requestUrl || !requestUrl.startsWith(endpoint)) {
      return originalFetch(input, init);
    }

    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init.headers || {}).forEach((value, key) => headers.set(key, value));
    headers.set('apikey', PUBLISHABLE_KEY);
    headers.set('Authorization', `Bearer ${PUBLISHABLE_KEY}`);

    const response = await originalFetch(input, { ...init, headers });
    if (!response.ok) {
      const detail = await response.clone().text().catch(() => '');
      console.error('[Delivery] Falha ao consultar catálogo:', response.status, detail);
      return response;
    }

    const remote = await response.clone().json();
    if (!Array.isArray(remote)) {
      console.error('[Delivery] A função não retornou uma lista de produtos.');
      return response;
    }

    const localBySku = new Map(LOCAL.map((product) => [String(product.id), product]));
    const merged = remote.map((product) => {
      const sku = String(product.sku || product.id);
      const local = localBySku.get(sku) || {};
      const cocaImages = {
        'COCA-2L': './assets/coca-cola-2l.webp',
        'COCA-ZERO-2L': './assets/coca-cola-zero-2l.webp',
        'COCA-ZERO-LATA': './assets/coca-cola-zero-lata-350ml.webp',
        'p049': './assets/p049-coca-cola-c3b958f1f7ed.webp',
      };
      const mergedProduct = {
        ...local,
        ...product,
        id: sku,
        // Fotos oficiais locais têm prioridade para os quatro SKUs Coca-Cola.
        // Nos demais produtos, preserva a URL do catálogo e a imagem local como fallback.
        image: cocaImages[sku] || product.image_url || product.image || local.image || '',
        fallbackImage: local.fallbackImage || '',
      };
      // Corrige a descrição divergente deste produto no catálogo público.
      if (/^Heineken Long Neck/i.test(String(mergedProduct.name || ''))) {
        mergedProduct.name = 'Heineken Long Neck 330 ml - Caixa com 6 unidades';
        mergedProduct.detail = 'Caixa com 6 garrafas · 330 ml';
        mergedProduct.variant = '';
        mergedProduct.image = 'data:image/webp;base64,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';
      }
      // Padroniza nome e volume dos quatro SKUs Coca-Cola para impedir
      // que a descrição local antiga (2 litros) apareça na lata de 350 ml.
      const cocaSpecs = {
        'p049': ['Coca-Cola lata 350 ml', 'Lata 350 ml'],
        'COCA-2L': ['Coca-Cola 2 litros', 'Garrafa 2 litros'],
        'COCA-ZERO-LATA': ['Coca-Cola Zero lata 350 ml', 'Lata 350 ml · Zero açúcar'],
        'COCA-ZERO-2L': ['Coca-Cola Zero 2 litros', 'Garrafa 2 litros · Zero açúcar'],
      };
      const cocaSpec = cocaSpecs[sku];
      if (cocaSpec) {
        mergedProduct.name = cocaSpec[0];
        mergedProduct.detail = cocaSpec[1];
        mergedProduct.variant = '';
      }

      return mergedProduct;
    });

    // Dados públicos usados para os avisos de disponibilidade do catálogo.
    window.__LIVE_CATALOG = merged;

    const responseHeaders = new Headers(response.headers);
    responseHeaders.delete('content-length');
    responseHeaders.delete('content-encoding');
    responseHeaders.set('content-type', 'application/json; charset=utf-8');
    return new Response(JSON.stringify(merged), {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  };
  // Sinaliza no cartão os produtos que aceitam pedido com confirmação manual.
  // A confirmação da disponibilidade acontece diretamente com a equipe da adega.
  window.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = '.stock-confirmation{display:block;margin-top:7px;padding:6px 9px;border-radius:8px;background:#fff4db;color:#805400;font-size:12px;line-height:1.35;font-weight:600}';
    document.head.append(style);

    const target = document.getElementById('products');
    if (!target) return;
    const checkoutForm = document.getElementById('checkout');
    checkoutForm?.addEventListener('submit', () => {
      if (typeof entries !== 'function') return;
      const manualItems = entries().filter(([product]) => product.requires_stock_confirmation);
      if (!manualItems.length) return;
      const notes = document.getElementById('notes');
      if (!notes) return;
      const names = manualItems.map(([product]) => product.name).slice(0, 8);
      const suffix = manualItems.length > names.length ? ', entre outros' : '';
      const message = 'ATENÇÃO: confirmar disponibilidade na adega antes de aceitar: ' + names.join(', ') + suffix + '.';
      if (!notes.value.includes('ATENÇÃO: confirmar disponibilidade na adega')) {
        notes.value = [notes.value.trim(), message].filter(Boolean).join(' | ');
      }
    }, true);

    const decorate = () => {
      const byId = new Map((window.__LIVE_CATALOG || []).map((product) => [String(product.id), product]));
      target.querySelectorAll('.product[data-product]').forEach((card) => {
        const product = byId.get(String(card.dataset.product));
        const existing = card.querySelector('.stock-confirmation');
        if (!product?.requires_stock_confirmation) {
          existing?.remove();
          return;
        }
        if (existing) return;
        const note = document.createElement('small');
        note.className = 'stock-confirmation';
        note.textContent = 'Disponibilidade a confirmar pela adega';
        const body = card.querySelector('.product-body');
        const bottom = body?.querySelector('.product-bottom');
        if (body) body.insertBefore(note, bottom || null);
      });
    };
    const observer = new MutationObserver(decorate);
    observer.observe(target, { childList: true, subtree: true });
    decorate();
  });
    // Corrige o catálogo global e adiciona telefone obrigatório ao checkout.
    const customerLabel = document.querySelector('#customer')?.closest('label');
    if (customerLabel && !document.getElementById('phone')) {
      const phoneLabel = document.createElement('label');
      phoneLabel.textContent = 'WhatsApp / telefone';
      const phone = document.createElement('input');
      phone.id = 'phone'; phone.type = 'tel'; phone.required = true;
      phone.maxLength = 20; phone.autocomplete = 'tel';
      phone.placeholder = '(11) 99999-9999';
      phoneLabel.append(phone);
      customerLabel.insertAdjacentElement('afterend', phoneLabel);
    }

    const checkoutForm = document.getElementById('checkout');
    checkoutForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!window.DELIVERY_ORDERS_ENDPOINT || !window.DELIVERY_PUBLIC_KEY) {
        toast('Integração indisponível. Fale com a adega.');
        return;
      }
      if (!window.__pendingDeliveryExternalId) window.__pendingDeliveryExternalId = crypto.randomUUID();
      const field = (id) => (document.getElementById(id)?.value || '').trim();
      const fulfillment = mode() === 'Entrega' ? 'entrega' : 'retirada';
      const notesField = document.getElementById('notes');
      const manualItems = entries().filter(([product]) => product.requires_stock_confirmation);
      if (manualItems.length && notesField && !notesField.value.includes('ATENÇÃO: confirmar disponibilidade na adega')) {
        const names = manualItems.map(([product]) => product.name).slice(0, 8).join(', ');
        notesField.value = [notesField.value.trim(), 'ATENÇÃO: confirmar disponibilidade na adega antes de aceitar: ' + names + '.'].filter(Boolean).join(' | ');
      }
      const button = document.getElementById('send');
      const label = button?.querySelector('.hold-label');
      const oldLabel = label?.textContent || '';
      if (button) button.disabled = true;
      if (label) label.textContent = 'Registrando pedido…';
      try {
        const response = await fetch(window.DELIVERY_ORDERS_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': window.DELIVERY_PUBLIC_KEY,
            'Authorization': 'Bearer ' + window.DELIVERY_PUBLIC_KEY,
          },
          body: JSON.stringify({
            external_order_id: window.__pendingDeliveryExternalId,
            customer_name: field('customer'),
            customer_phone: field('phone'),
            fulfillment_type: fulfillment,
            payment_method: payment(),
            address: fulfillment === 'entrega' ? {
              cep: field('cep'), street: field('street'), number: field('number'),
              district: field('district'), city: field('city'), extra: field('extra'),
            } : null,
            notes: field('notes'),
            items: entries().map(([product, quantity]) => ({
              sku: product.id, quantity, variant: product.opt || '',
            })),
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.ok) throw new Error(result.error || 'Não foi possível registrar o pedido.');
        const orderId = result.order.id;
        const notes = document.getElementById('notes');
        const orderNote = 'Pedido registrado na Gestão: ' + orderId;
        if (notes && !notes.value.includes(orderId)) notes.value = [notes.value.trim(), orderNote].filter(Boolean).join(' | ');
        if (typeof enviarPDV === 'function') enviarPDV();
        const message = buildMessage();
        const orderAmount = total() + fee();
        const url = 'https://wa.me/' + STORE.whatsapp + '?text=' + encodeURIComponent(message);
        if (typeof pendingUrl !== 'undefined') pendingUrl = url;

        // Limpa a sacola somente depois que a Gestão confirmou o registro do pedido.
        // A mensagem e o valor do pedido já foram montados antes de zerar os itens.
        for (const [product] of entries()) setQty(product.key, 0);

        if (payment() === 'Pix' && typeof pixReady === 'function' && pixReady()) {
          try {
            const code = pixPayload(orderAmount);
            document.getElementById('pixCode').value = code;
            renderQr(code);
            show('pixDialog');
            return;
          } catch (_) { toast('Pix indisponível. Solicite a chave no WhatsApp.'); }
        }
        location.href = url;
      } catch (error) {
        toast(error?.message || 'Falha ao registrar o pedido. Tente novamente.');
      } finally {
        if (button) button.disabled = false;
        if (label) label.textContent = oldLabel;
      }
    }, true);


  window.addEventListener('DOMContentLoaded', () => {
    const style=document.createElement('style');
    style.textContent=`
      .product{cursor:pointer}
      .product .combo-opts,.product .variant-select,.product .variant-thumbs{display:none!important}
      .product .add{width:auto;min-width:112px;padding:0 14px;height:42px;border-radius:12px;font-size:0}
      .product .add:after{content:'Escolher';font-size:13px;font-weight:750}
      .asi-product-sheet{width:min(620px,calc(100% - 28px))!important;max-width:620px!important;max-height:min(92vh,850px)!important;overflow:hidden!important;border:0!important;border-radius:22px!important;padding:0!important;margin:auto!important;background:#fff!important;color:#252a2b!important;box-shadow:0 24px 80px #0005!important}
      .asi-product-sheet::backdrop{background:#1119;backdrop-filter:blur(4px)}
      .asi-sheet-scroll{max-height:92vh;overflow:auto;padding-bottom:94px}
      .asi-sheet-photo{height:clamp(190px,34vh,310px)!important;min-height:190px!important;display:grid;place-items:center;position:relative;background:#f5f6f3;overflow:hidden}
      .asi-sheet-photo img{display:block!important;width:100%!important;height:100%!important;max-height:none!important;object-fit:contain!important;padding:12px!important;margin:0!important}
      .asi-sheet-close{position:absolute;right:12px;top:12px;z-index:2;width:40px;height:40px;border:0;border-radius:50%;background:#fffffff2;color:#222;font-size:25px;box-shadow:0 2px 8px #0002}
      .asi-sheet-content{padding:20px 22px 8px!important;display:block!important}
      .asi-sheet-category{font-size:11px!important;font-weight:800!important;letter-spacing:.09em;text-transform:uppercase;color:#a16d0c;margin:0 0 7px}
      .asi-sheet-title{display:block!important;margin:0 38px 8px 0!important;font-size:25px!important;line-height:1.2!important;font-weight:850!important;color:#242927!important}
      .asi-sheet-description{display:block!important;margin:0!important;font-size:14px!important;line-height:1.55!important;color:#68716d!important;white-space:normal}
      .asi-sheet-price{display:block!important;margin:13px 0 18px!important;font-size:25px!important;line-height:1.2!important;font-weight:850!important;color:#96650b!important}
      .asi-option-section{display:block!important;border-top:1px solid #e8ebe6;padding:16px 0 4px;margin:0}
      .asi-option-title{font-size:15px!important;font-weight:800!important;color:#252a27!important;margin:0 0 4px!important}
      .asi-option-help{font-size:12px!important;line-height:1.45!important;color:#77817b!important;margin:0 0 11px!important}
      .asi-option-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
      .asi-option-select{display:block!important;width:100%!important;min-width:0!important;min-height:46px!important;padding:0 12px!important;border:1px solid #dfe4dd!important;border-radius:11px!important;background:#fff!important;color:#29302c!important;font-size:14px!important}
      .asi-sheet-footer{position:sticky;bottom:0;z-index:3;display:flex!important;align-items:center!important;gap:12px!important;padding:13px 18px max(13px,env(safe-area-inset-bottom))!important;background:#fff!important;border-top:1px solid #e8ebe6!important;box-shadow:0 -8px 20px #1c261008}
      .asi-sheet-qty{display:flex!important;align-items:center!important;gap:12px!important;min-height:46px!important;padding:4px 9px!important;border:1px solid #dfe4dd!important;border-radius:12px!important}
      .asi-sheet-qty button{width:30px!important;height:30px!important;border:0!important;border-radius:8px!important;background:#f2f4f0!important;color:#27302b!important;font-size:19px!important}
      .asi-sheet-qty b{min-width:12px;text-align:center}
      .asi-sheet-add{flex:1!important;min-height:48px!important;border:0!important;border-radius:12px!important;background:#e9b12b!important;color:#302108!important;font-size:15px!important;font-weight:850!important}
      .asi-suggestions{margin:30px 0 14px}
      .asi-suggestions-head{display:flex;align-items:end;justify-content:space-between;gap:10px;margin-bottom:13px}
      .asi-suggestions-head h2{margin:0;font-size:22px;color:#252a2b}
      .asi-suggestions-head small{font-size:12px;color:#7a837e}
      .asi-suggestions-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .asi-suggestion{min-width:0;border:1px solid #e5e9e3;border-radius:14px;background:#fff;overflow:hidden;cursor:pointer}
      .asi-suggestion img{display:block;width:100%;height:112px;object-fit:contain;background:#f2f4f1;padding:8px}
      .asi-suggestion strong{display:block;padding:9px 10px 3px;font-size:12px;line-height:1.35;color:#303632}
      .asi-suggestion span{display:block;padding:0 10px 10px;color:#95650d;font-size:14px;font-weight:850}
      @media(max-width:600px){
        .asi-product-sheet{width:100%!important;max-width:none!important;max-height:94dvh!important;margin:auto 0 0!important;border-radius:22px 22px 0 0!important}
        .asi-sheet-scroll{max-height:94dvh;padding-bottom:88px}
        .asi-sheet-photo{height:clamp(175px,29vh,245px)!important}
        .asi-sheet-content{padding:17px 17px 5px!important}
        .asi-sheet-title{font-size:22px!important}
        .asi-sheet-description{font-size:13px!important}
        .asi-option-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
        .asi-sheet-footer{padding:10px 13px max(10px,env(safe-area-inset-bottom))!important;gap:9px!important}
        .asi-suggestions-grid{display:flex;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x proximity}
        .asi-suggestion{flex:0 0 145px;scroll-snap-align:start}
        .asi-suggestion img{height:105px}
      }
    `;
    document.head.append(style);
    const catalog=()=>window.__LIVE_CATALOG||window.CATALOG||[];
    const findProduct=id=>catalog().find(item=>String(item.id)===String(id)||String(item.sku)===String(id));
    const dialog=document.createElement('dialog');dialog.className='asi-product-sheet';
    dialog.innerHTML='<div class="asi-sheet-scroll"><div class="asi-sheet-photo"><img alt=""><button class="asi-sheet-close" type="button" aria-label="Fechar">×</button></div><div class="asi-sheet-content"><div class="asi-sheet-category"></div><h2 class="asi-sheet-title"></h2><p class="asi-sheet-description"></p><strong class="asi-sheet-price"></strong><div class="asi-sheet-options"></div></div></div><div class="asi-sheet-footer"><div class="asi-sheet-qty"><button type="button" data-step="-1" aria-label="Diminuir">−</button><b>1</b><button type="button" data-step="1" aria-label="Aumentar">+</button></div><button type="button" class="asi-sheet-add">Adicionar à sacola</button></div>';
    document.body.append(dialog);
    let selected=null,quantity=1,keyForCart='';
    const q=s=>dialog.querySelector(s);
    const makeSelect=(label,values,initial)=>{const s=document.createElement('select');s.className='asi-option-select';s.setAttribute('aria-label',label);values.forEach(v=>{const o=document.createElement('option');o.value=v.v;o.textContent=v.t;s.append(o)});if(initial!==undefined)s.value=initial;return s};
    const iceOptions=[{v:'coco',t:'Coco'},{v:'maracuja',t:'Maracujá'},{v:'melancia',t:'Melancia'},{v:'morango',t:'Morango'}];
    const rbOptions=[{v:'Original',t:'Original'},{v:'Sugarfree',t:'Sugarfree'},{v:'Tropical',t:'Tropical (Yellow Edition)'},{v:'Melancia',t:'Melancia (Summer Edition)'},{v:'Morango e Pêssego',t:'Morango e Pêssego'}];
    const balyOptions=[{v:'Tradicional',t:'Tradicional'},{v:'Melancia',t:'Melancia'},{v:'Maçã verde',t:'Maçã verde'},{v:'Morango e pêssego sem açúcar',t:'Morango e pêssego sem açúcar'}];
    function optionSection(title,help,selects){const section=document.createElement('section');section.className='asi-option-section';const h=document.createElement('h3');h.className='asi-option-title';h.textContent=title;section.append(h);if(help){const p=document.createElement('p');p.className='asi-option-help';p.textContent=help;section.append(p)}const grid=document.createElement('div');grid.className='asi-option-grid';selects.forEach(s=>grid.append(s));section.append(grid);return section}
    function openProduct(product){
      if(!product||product.active===false||!(Number(product.price)>0))return;
      selected=product;quantity=1;keyForCart=String(product.id);
      const img=q('.asi-sheet-photo img');img.src=product.image||product.image_url||product.fallbackImage||product.referenceImage||'';img.alt=product.name||'Produto';
      q('.asi-sheet-category').textContent=product.category||'Produto';
      q('.asi-sheet-title').textContent=product.name||'Produto';
      q('.asi-sheet-description').textContent=product.detail||product.description||product.variant||'Produto selecionado na Adega Santa Inês.';
      q('.asi-sheet-price').textContent=Number(product.price).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
      const options=q('.asi-sheet-options');options.replaceChildren();
      const isCombo=String(product.category||'').toLocaleLowerCase('pt-BR').includes('combo');
      if(isCombo){
        const isBaly=['pgc01','pgc02'].includes(String(product.id));
        const iceSelects=[1,2,3,4].map(n=>makeSelect('Sabor do gelo '+n,iceOptions,'coco'));
        options.append(optionSection('Escolha os 4 gelos','Selecione o sabor de cada unidade que acompanha o combo.',iceSelects));
        if(isBaly){
          const baly=makeSelect('Sabor da Baly 2 litros',balyOptions,'Tradicional');
          options.append(optionSection('Escolha o sabor da Baly 2 L','Acompanha uma garrafa de 2 litros.',[baly]));
          keyForCart=()=>String(product.id)+'|sabor|Baly '+baly.value+' · gelos '+iceSelects.map(s=>s.value).join(', ');
        }else{
          const rb=makeSelect('Sabor dos quatro Red Bull',rbOptions,'Original');
          options.append(optionSection('Escolha o Red Bull','As quatro latas de 250 ml serão do sabor selecionado.',[rb]));
          keyForCart=()=>String(product.id)+'|'+iceSelects.map(s=>s.value).sort().join('-')+'|'+rb.value;
        }
      }else{
        const variants=catalog().filter(p=>String(p.group||'')===String(product.group||product.id));
        if(variants.length>1){
          const select=makeSelect('Variação do produto',variants.map(v=>({v:String(v.id),t:v.variant||v.name})),String(product.id));
          options.append(optionSection('Escolha a opção','Selecione a variação desejada.',[select]));
          keyForCart=()=>String(select.value);
        }
      }
      q('.asi-sheet-qty b').textContent='1';
      if(!dialog.open)dialog.showModal();
    }
    q('.asi-sheet-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
    dialog.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{quantity=Math.max(1,Math.min(99,quantity+Number(button.dataset.step)));q('.asi-sheet-qty b').textContent=String(quantity)}));
    q('.asi-sheet-add').addEventListener('click',()=>{
      if(!selected)return;
      const key=typeof keyForCart==='function'?keyForCart():keyForCart;
      const current=typeof cart!=='undefined'?(Number(cart[key])||0):0;
      if(typeof setQty==='function')setQty(key,current+quantity);
      else if(typeof window.setQty==='function')window.setQty(key,current+quantity);
      dialog.close();if(typeof toast==='function')toast('Adicionado à sacola');
    });
    document.addEventListener('click',event=>{
      const card=event.target.closest('.product[data-product]');
      if(!card)return;
      event.preventDefault();event.stopImmediatePropagation();
      openProduct(findProduct(card.dataset.product));
    },true);
    function renderSuggestions(){
      const items=catalog().filter(p=>p.active!==false&&Number(p.price)>0);
      if(!items.length)return;
      let section=document.getElementById('asi-suggestions');
      if(!section){section=document.createElement('section');section.id='asi-suggestions';section.className='asi-suggestions';document.getElementById('catalog')?.append(section)}
      const picks=['p122','p123','p052','p053','p056','p072','p049','p035'].map(id=>items.find(p=>String(p.id)===id)).filter(Boolean).slice(0,4);
      if(!picks.length){section.remove();return}
      section.replaceChildren();const head=document.createElement('div');head.className='asi-suggestions-head';const title=document.createElement('h2');title.textContent='Peça também';const sub=document.createElement('small');sub.textContent='Combine com seu pedido';head.append(title,sub);section.append(head);
      const grid=document.createElement('div');grid.className='asi-suggestions-grid';
      picks.forEach(product=>{const card=document.createElement('article');card.className='asi-suggestion';card.tabIndex=0;const img=document.createElement('img');img.loading='lazy';img.alt=product.name||'';img.src=product.image||product.fallbackImage||product.referenceImage||'';const name=document.createElement('strong');name.textContent=product.name||'Produto';const price=document.createElement('span');price.textContent=Number(product.price).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});card.append(img,name,price);card.addEventListener('click',()=>openProduct(product));card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProduct(product)}});grid.append(card)});section.append(grid);
    }
    const target=document.getElementById('products');
    if(target)new MutationObserver(renderSuggestions).observe(target,{childList:true,subtree:true});

    renderSuggestions();
    setTimeout(renderSuggestions,900);

    // Vitrines horizontais no topo do feed: itens reais do catálogo, com preço e seleção originais.
    const moneyLabel=value=>Number(value||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
    const makeRail=(id,title,subtitle,items)=>{
      let section=document.getElementById(id);
      if(!items.length){section?.remove();return}
      if(!section){section=document.createElement('section');section.id=id;section.className='asi-feature-rail';}
      section.replaceChildren();
      const header=document.createElement('div');header.className='asi-feature-head';
      const copy=document.createElement('div');const h=document.createElement('h2');h.textContent=title;
      const p=document.createElement('p');p.textContent=subtitle;copy.append(h,p);
      const controls=document.createElement('div');controls.className='asi-rail-controls';
      const prev=document.createElement('button');prev.type='button';prev.setAttribute('aria-label','Rolar para a esquerda');prev.textContent='‹';
      const next=document.createElement('button');next.type='button';next.setAttribute('aria-label','Rolar para a direita');next.textContent='›';
      controls.append(prev,next);header.append(copy,controls);section.append(header);
      const rail=document.createElement('div');rail.className='asi-feature-track';rail.id=id+'-track';
      items.forEach(product=>{
        const card=document.createElement('button');card.type='button';card.className='asi-feature-card';
        const photo=document.createElement('span');photo.className='asi-feature-photo';
        const url=product.image||product.image_url||product.fallbackImage||product.referenceImage||'';
        if(url){const img=document.createElement('img');img.loading='lazy';img.decoding='async';img.alt=product.name||'';img.src=url;photo.append(img)}
        else {const symbol=document.createElement('span');symbol.textContent=id==='asi-vodka-feature'?'🍸':'🍺';photo.append(symbol)}
        const name=document.createElement('strong');name.textContent=product.name||'Produto';
        const price=document.createElement('b');price.textContent=moneyLabel(product.price);
        const tag=document.createElement('small');tag.textContent=id==='asi-vodka-feature'?'Destaque premium':'Preço especial';
        card.append(photo,name,price,tag);card.addEventListener('click',()=>openProduct(product));rail.append(card);
      });
      section.append(rail);
      prev.addEventListener('click',()=>rail.scrollBy({left:-Math.max(220,rail.clientWidth*.75),behavior:'smooth'}));
      next.addEventListener('click',()=>rail.scrollBy({left:Math.max(220,rail.clientWidth*.75),behavior:'smooth'}));
      const catalogRoot=document.getElementById('catalog');
      const productGrid=document.getElementById('products');
      if(catalogRoot&&productGrid&&section.nextElementSibling!==catalogRoot)catalogRoot.before(section);
    };
    const renderFeatureRails=()=>{
      const items=catalog().filter(p=>p.active!==false&&p.delivery_enabled!==false&&Number(p.price)>0);
      // Barra de combos: só combos (vodka, whisky e gin), do mais barato para o mais caro.
      const comboPicks=items.filter(p=>String(p.category||'').toLocaleLowerCase('pt-BR').startsWith('combos'))
        .sort((a,b)=>Number(a.price)-Number(b.price)).slice(0,12);
      const beerCases=items.filter(p=>{
        const category=String(p.category||'').toLocaleLowerCase('pt-BR');
        const name=String(p.name||'').toLocaleLowerCase('pt-BR');
        return category==='fardos'||(category==='cervejas'&&/(caixa|fardo|pack|combo)/i.test(name));
      }).sort((a,b)=>Number(a.price)-Number(b.price)).slice(0,12);
      makeRail('asi-vodka-feature','Combos especiais','Vodka, whisky e gin prontos para servir',comboPicks);
      makeRail('asi-beer-feature','Combos & fardos de cerveja','Opções com ótimo custo-benefício',beerCases);
      const cocaProducts=items.filter(p=>String(p.category||'')==='Refrigerantes'&&/^Coca-Cola/i.test(String(p.name||''))).sort((a,b)=>String(a.name).localeCompare(String(b.name),'pt-BR'));
      makeRail('asi-coca-feature','Coca-Cola em destaque','Lata e garrafa de 2 litros · tradicional e zero',cocaProducts);
    };
    renderFeatureRails();
    const featureObserver=new MutationObserver(renderFeatureRails);
    if(target)featureObserver.observe(target,{childList:true,subtree:true});
    setTimeout(renderFeatureRails,1200);

  },{once:true});



  // Ajustes finais dos cards: evitar estouro horizontal e uniformizar a grade mobile.


  // Folha final do redesign mobile: carregada depois dos estilos legados.
  const mobileTheme = document.createElement('link');
  mobileTheme.rel = 'stylesheet';
  mobileTheme.href = './mobile-redesign.css?v=20261230';
  document.head.appendChild(mobileTheme);

  // Aplica o layout depois que o catálogo e os componentes legados terminarem de montar.
  const applyMobileLayout = () => {
    const style = document.createElement('style');
    style.id = 'asi-mobile-layout-final';
    style.textContent = `
      html,body{max-width:100%;overflow-x:hidden}
      body{background:#f6f6f3!important;color:#202725!important}
      .header{position:sticky!important;top:0!important;z-index:40!important;min-height:74px!important;height:auto!important;padding:8px 14px!important;background:rgba(255,255,255,.97)!important;border-bottom:1px solid #e5e8e3!important;box-shadow:0 3px 18px #17221a0d!important;backdrop-filter:blur(14px)!important}
      .brand{min-width:0!important;gap:10px!important}
      .brand img{width:52px!important;height:50px!important;object-fit:contain!important}
      .brand b{font-size:clamp(19px,5vw,24px)!important;line-height:1.08!important}
      .brand small{font-size:9px!important;letter-spacing:1.8px!important}
      main{width:100%!important;max-width:1120px!important;box-sizing:border-box!important;padding:0 14px 150px!important;margin:0 auto!important}
      .hero{margin-top:14px!important;min-height:215px!important;padding:22px 16px!important;border-radius:20px!important;overflow:hidden!important}
      .hero h1{font-size:clamp(31px,8vw,42px)!important;line-height:1.05!important}
      .hero-text{max-width:62%!important}
      .hero-logo{max-width:65%!important;right:-7%!important;opacity:.75!important}
      .info-strip{margin:13px 0 22px!important}
      .section-head{display:flex!important;align-items:end!important;justify-content:space-between!important;gap:12px!important}
      .section-head h2{font-size:23px!important;line-height:1.15!important}
      .search{display:flex!important;width:100%!important;box-sizing:border-box!important}
      .chips{display:flex!important;position:relative!important;top:auto!important;z-index:2!important;gap:9px!important;overflow-x:auto!important;overflow-y:hidden!important;padding:10px 0 14px!important;margin:0!important;background:transparent!important;scroll-snap-type:x proximity!important;scrollbar-width:none!important;-webkit-overflow-scrolling:touch!important}
      .chips::-webkit-scrollbar{display:none!important}
      .chip{flex:0 0 78px!important;width:78px!important;min-width:78px!important;max-width:78px!important;min-height:0!important;height:auto!important;display:flex!important;flex-direction:column!important;align-items:center!important;gap:5px!important;padding:5px 4px 8px!important;border:1px solid transparent!important;border-radius:13px!important;font-size:10px!important;line-height:1.2!important;white-space:normal!important;overflow:hidden!important;scroll-snap-align:start!important}
      .chip-visual{width:100%!important;height:53px!important;min-height:53px!important;overflow:hidden!important;border-radius:10px!important}
      .chip-label{display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;min-height:25px!important;max-height:25px!important;overflow:hidden!important}
      .products{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:stretch!important;grid-auto-rows:1fr!important;gap:12px!important;width:100%!important}
      #products>.product{display:flex!important;flex-direction:column!important;align-self:stretch!important;min-width:0!important;width:100%!important;height:100%!important;min-height:0!important;overflow:hidden!important;box-sizing:border-box!important;border:1px solid #e5e8e3!important;border-radius:18px!important;background:#fff!important;box-shadow:0 4px 16px #17221a0a!important}
      #products .product-photo{display:grid!important;place-items:center!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;aspect-ratio:1/1!important;flex:0 0 auto!important;padding:8px!important;box-sizing:border-box!important;overflow:hidden!important;background:#fff!important;border-bottom:1px solid #f0f0eb!important}
      #products .product-photo img{display:block!important;width:100%!important;height:100%!important;min-height:0!important;max-height:100%!important;object-fit:contain!important;object-position:center!important;padding:2px!important;background:#fff!important}
      #products .product-body{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;align-items:stretch!important;min-width:0!important;padding:11px!important;box-sizing:border-box!important;gap:0!important}
      #products .product h3{display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:3!important;max-height:4.05em!important;min-height:0!important;overflow:hidden!important;margin:0 0 5px!important;font-size:13px!important;line-height:1.35!important;overflow-wrap:anywhere!important;color:#29312d!important}
      #products .product .detail{display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;min-height:31px!important;max-height:34px!important;overflow:hidden!important;margin:0 0 9px!important;font-size:11px!important;line-height:1.4!important;color:#77817b!important}
      #products .product .stock-confirmation{display:block!important;width:100%!important;box-sizing:border-box!important;margin:0 0 9px!important;padding:7px 8px!important;border:1px solid #f1e1b8!important;border-radius:10px!important;background:#fff7e4!important;color:#79550e!important;font-size:10px!important;line-height:1.35!important;font-weight:700!important;overflow-wrap:anywhere!important}
      #products .product .product-bottom{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-end!important;gap:8px!important;width:100%!important;min-width:0!important;margin-top:auto!important}
      #products .product .price{display:block!important;width:100%!important;min-width:0!important;margin:0!important;font-size:clamp(16px,4.4vw,19px)!important;line-height:1.15!important;white-space:nowrap!important;color:#94640d!important}
      #products .product .price.pending{font-size:12px!important;white-space:normal!important}
      #products .product .add{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-width:0!important;max-width:100%!important;height:40px!important;min-height:40px!important;box-sizing:border-box!important;padding:0 9px!important;margin:0!important;border:0!important;border-radius:11px!important;background:#e8b12b!important;color:#2d210b!important;font-size:0!important;line-height:1!important;white-space:nowrap!important;flex:none!important}
      #products .product .add:after{content:"Adicionar à sacola"!important;font-size:11px!important;font-weight:800!important}
      #products .product .add:disabled{background:#eceeea!important;color:#737b75!important}
      #products .product .add:disabled:after{content:"Indisponível"!important}
      #products .product .qty-inline{display:block!important;min-height:14px!important;margin:6px 0 0!important;font-size:10px!important}
      .bottom{position:fixed!important;left:0!important;right:0!important;bottom:0!important;z-index:60!important;display:flex!important;justify-content:space-around!important;gap:5px!important;padding:8px 10px calc(8px + env(safe-area-inset-bottom))!important;background:rgba(255,255,255,.97)!important;border-top:1px solid #e5e8e3!important;box-shadow:0 -5px 22px #17221a12!important;backdrop-filter:blur(14px)!important}
      .bottom button{flex:1 1 0!important;min-width:0!important;min-height:49px!important;font-size:11px!important;color:#65706a!important}
      .bottom button:first-child{color:#94640d!important}
      .cartbar{bottom:calc(76px + env(safe-area-inset-bottom))!important;left:12px!important;right:12px!important;max-width:540px!important;background:#fff!important;color:#202725!important;border:1px solid #ead6a9!important}
      #toast{bottom:calc(140px + env(safe-area-inset-bottom))!important}
      @media(min-width:700px){
        main{padding-left:24px!important;padding-right:24px!important}
        .products{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:17px!important}
        .chips{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;overflow:visible!important}
        .chip{width:auto!important;max-width:none!important;flex:initial!important}
        #products .product-body{padding:14px!important}
        #products .product h3{font-size:15px!important}
        .bottom{max-width:640px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;border-radius:16px 16px 0 0!important}
      }
      @media(max-width:380px){
        .header{min-height:66px!important;padding:6px 10px!important}
        .brand img{width:46px!important;height:44px!important}
        .brand b{font-size:19px!important}
        main{padding-left:10px!important;padding-right:10px!important}
        .products{gap:9px!important}
        #products .product-body{padding:9px!important}
        #products .product h3{font-size:12px!important}
        #products .product .price{font-size:15px!important}
        #products .product .add{height:36px!important;min-height:36px!important}
        #products .product .add:after{font-size:10px!important}
      }
    `;
    document.getElementById('asi-mobile-layout-final')?.remove();
    document.head.appendChild(style);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(applyMobileLayout, 0), { once: true });
  } else {
    setTimeout(applyMobileLayout, 0);
  }

  // Vitrines comerciais: campanhas de categoria e marcas presentes no catálogo ao vivo.
  const homeMerchandising = document.createElement('script');
  homeMerchandising.src = './home-merchandising.js?v=20261230';
  homeMerchandising.async = false;
  document.head.appendChild(homeMerchandising);

})();
// Padrão visual unificado dos cards: fundo branco, arte centralizada e tamanho único
// (quadrado) nos cards da grade e nos cards de destaque. Carregado por último para
// vencer os estilos anteriores (HTML, service worker e mobile-redesign).
(() => {
  const style = document.createElement('style');
  style.id = 'asi-card-unify';
  style.textContent = `
    html body .product, html body #products .product, html body .asi-feature-card, html body .asi-suggestion, html body .asi-campaign-card, html body .asi-brand-card{background:#fff!important}
    html body .product-photo,html body #products .product-photo,html body .product .product-photo,html body .asi-feature-photo,html body .asi-suggestion-photo{
      background:#fff!important;display:flex!important;align-items:center!important;justify-content:center!important;
      width:100%!important;height:auto!important;max-height:none!important;aspect-ratio:1/1!important;
      padding:0!important;margin:0!important;overflow:hidden!important;border-radius:0!important;box-shadow:none!important}
    html body .product-photo img,html body #products .product-photo img,html body .asi-feature-photo img,html body .asi-suggestion img{
      display:block!important;width:100%!important;height:100%!important;max-height:100%!important;min-height:0!important;
      object-fit:contain!important;object-position:center center!important;margin:0 auto!important;
      padding:10px!important;background:#fff!important;transform:none!important;filter:none!important;opacity:1!important}
    html body .product-photo .photo-label, html body .product-photo .photo-provisional{display:none!important}
    html body .asi-feature-card{flex:0 0 160px!important;width:160px!important;max-width:160px!important;min-width:160px!important;align-items:stretch!important}
    html body .asi-feature-card strong{min-height:34px}
    html body .asi-suggestion img{height:auto!important;aspect-ratio:1/1!important}
    html body .asi-suggestion{flex:0 0 150px}
  `;
  document.head.append(style);
  // Outros scripts adicionam estilos depois; mantém este bloco sempre por último no <head>.
  const keepLast = () => { if (document.head.lastElementChild !== style) document.head.append(style); };
  new MutationObserver(keepLast).observe(document.head, { childList: true });
})();


/* Visual refresh: carrega a camada de acabamento sem alterar fluxos ou dados. */
(function(){
  function applyAdegaVisualRefresh(){
    if(document.querySelector('link[data-asi-visual-refresh]')) return;
    var link=document.createElement('link');
    link.rel='stylesheet';
    link.href='./mobile-redesign.css?v=20261231';
    link.setAttribute('data-asi-visual-refresh','true');
    document.head.appendChild(link);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',applyAdegaVisualRefresh,{once:true});
  else applyAdegaVisualRefresh();
})();

/* Banner de chamada para ação: logo original + acesso rápido ao catálogo. */
(function(){
  function addOrderBanner(){
    if(document.getElementById('asi-order-banner')) return;
    var header=document.querySelector('header.header');
    var catalog=document.getElementById('catalog');
    if(!header || !catalog) return;
    var link=document.createElement('a');
    link.id='asi-order-banner';
    link.href='#catalog';
    link.setAttribute('aria-label','Faça o seu pedido na Adega Santa Inês');
    link.innerHTML='<img src="./assets/banners/banner-faca-seu-pedido.svg" alt="Adega Santa Inês — Faça o seu pedido. Peça pelo nosso delivery." loading="eager" decoding="async">';
    link.addEventListener('click',function(e){
      e.preventDefault();
      catalog.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    });
    var style=document.createElement('style');
    style.id='asi-order-banner-style';
    style.textContent=`
      #asi-order-banner{display:block;width:min(1240px,calc(100% - 44px));margin:18px auto 4px;border-radius:20px;overflow:hidden;line-height:0;box-shadow:0 10px 28px rgba(24,10,8,.14);border:1px solid rgba(201,157,67,.32);cursor:pointer}
      #asi-order-banner img{display:block;width:100%;height:auto;aspect-ratio:2.5/1;object-fit:cover}
      #asi-order-banner:focus-visible{outline:3px solid #e9b12b;outline-offset:4px}
      @media(max-width:600px){#asi-order-banner{width:calc(100% - 28px);margin:12px auto 2px;border-radius:14px}#asi-order-banner img{aspect-ratio:2.1/1;object-position:center}}
      @media(prefers-reduced-motion:no-preference){#asi-order-banner{transition:transform .18s ease,box-shadow .18s ease}#asi-order-banner:active{transform:scale(.99)}}
    `;
    document.head.appendChild(style);
    header.insertAdjacentElement('afterend',link);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',addOrderBanner,{once:true});
  else addOrderBanner();
})();
