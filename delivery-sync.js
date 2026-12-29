/* Integração do catálogo da Gestão com o Delivery.
   A chave abaixo é publishable (pública); nunca coloque service_role neste arquivo. */
(() => {
  'use strict';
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
      return {
        ...local,
        ...product,
        id: sku,
        image: product.image_url || local.image || '',
        fallbackImage: local.fallbackImage || '',
      };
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


})();
