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
        image: local.image || '',
        fallbackImage: local.fallbackImage || '',
      };
    });

    // Expor apenas o catálogo público ao renderizador do site para indicar itens que exigem conferência manual.\n    window.__LIVE_CATALOG = merged;\n\n    const responseHeaders = new Headers(response.headers);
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

})();
