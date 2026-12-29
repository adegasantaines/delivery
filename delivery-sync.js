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
    .chips{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:12px;padding:15px 0 19px;position:relative;top:auto;background:transparent;overflow:visible}
    .chip{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;min-width:0;min-height:0;padding:0 0 9px;border:1px solid transparent;border-radius:15px;background:transparent;color:#4b5352;font-size:13px;font-weight:750;white-space:normal;line-height:1.25;text-align:center}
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
    @media(max-width:600px){main{padding-left:14px;padding-right:14px}.hero{min-height:245px;padding:23px 17px;border-radius:18px}.hero-text{max-width:245px}.hero h1{font-size:36px}.hero-logo{width:72%;right:-17%;opacity:.55}.chips{display:flex;overflow-x:auto;gap:10px;padding:13px 1px 17px;scroll-snap-type:x proximity}.chip{flex:0 0 92px;scroll-snap-align:start;font-size:11px}.chip-visual{height:70px;border-radius:12px}.chip-label{min-height:30px}.products{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.product-photo{height:142px}.product-body{padding:11px}.product h3{font-size:13px}.price{font-size:17px}.feature{min-height:135px}.section-head h2{font-size:22px}}
  `;
  document.head.appendChild(redesign);
  function decorateCategoryTiles(){
    const nav=document.getElementById('chips');
    if(!nav)return;
    const catalog=window.__LIVE_CATALOG||window.CATALOG||[];
    const icons={'Todos':'✦','Cervejas':'🍺','Fardos':'📦','Combos de whisky':'🥃','Combos de gin':'🍸','Whiskies':'🥃','Gins':'🍸','Licores e aperitivos':'🍹','Refrigerantes':'🥤','Energéticos':'⚡','Ice e chopp de vinho':'🍷','Cigarros':'🚬','Tabacaria':'🪵','Salgadinhos':'🍿','Vinhos':'🍷','Cachaças':'🍶','Carvão e acessórios':'🔥'};
    nav.querySelectorAll('.chip').forEach(button=>{
      if(button.dataset.visualReady==='1')return;
      const name=button.textContent.trim();
      const product=catalog.find(item=>item.category===name&&(item.image||item.fallbackImage||item.referenceImage));
      const visual=document.createElement('span');visual.className='chip-visual';
      const url=product&&(product.image||product.fallbackImage||product.referenceImage);
      if(url){const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';img.src=url;visual.append(img)}
      else visual.textContent=icons[name]||'✦';
      const label=document.createElement('span');label.className='chip-label';label.textContent=name;
      button.replaceChildren(visual,label);button.dataset.visualReady='1';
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
      const mergedProduct = {
        ...local,
        ...product,
        id: sku,
        image: product.image_url || local.image || '',
        fallbackImage: local.fallbackImage || '',
      };
      // Corrige a descrição divergente deste produto no catálogo público.
      if (/^Heineken Long Neck.*Caixa com 6 unidades/i.test(String(mergedProduct.name || ''))) {
        mergedProduct.name = 'Heineken Long Neck 250 ml - Caixa com 6 unidades';
        mergedProduct.detail = 'Caixa com 6 garrafas · 250 ml';
        mergedProduct.variant = '';
        mergedProduct.image = 'data:image/webp;base64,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...';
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
        const url = 'https://wa.me/' + STORE.whatsapp + '?text=' + encodeURIComponent(message);
        if (typeof pendingUrl !== 'undefined') pendingUrl = url;
        if (payment() === 'Pix' && typeof pixReady === 'function' && pixReady()) {
          try {
            const code = pixPayload(total() + fee());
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
  },{once:true});



  // Ajustes finais dos cards: evitar estouro horizontal e uniformizar a grade mobile.


  // Folha final do redesign mobile: carregada depois dos estilos legados.
  const mobileTheme = document.createElement('link');
  mobileTheme.rel = 'stylesheet';
  mobileTheme.href = './mobile-redesign.css?v=20261229';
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
})();
