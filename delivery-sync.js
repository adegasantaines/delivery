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
        mergedProduct.image = 'data:image/webp;base64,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';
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
