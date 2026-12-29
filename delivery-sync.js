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
})();
