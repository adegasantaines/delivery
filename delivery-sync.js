/* Integração incremental do catálogo. Carregar depois de window.STORE e window.CATALOG,
   e antes do script principal do Delivery. Preserva imagens e metadados locais. */
(() => {
  const STORE = window.STORE;
  const LOCAL = Array.isArray(window.CATALOG) ? window.CATALOG : [];
  if (!STORE) return;
  const endpoint = `${window.SUPABASE_URL || ''}/functions/v1/delivery-catalog`;
  if (!window.SUPABASE_URL) {
    console.warn('[Delivery] Defina window.SUPABASE_URL antes de carregar delivery-sync.js.');
    return;
  }
  STORE.catalogEndpoint = endpoint;
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const response = await originalFetch(input, init);
    const requestUrl = typeof input === 'string' ? input : input?.url;
    if (!requestUrl || !requestUrl.startsWith(endpoint) || !response.ok) return response;
    const remote = await response.clone().json();
    if (!Array.isArray(remote)) return response;
    const localBySku = new Map(LOCAL.map((p) => [p.id, p]));
    const merged = remote.map((p) => ({ ...(localBySku.get(p.sku || p.id) || {}), ...p,
      id: p.sku || p.id,
      image: localBySku.get(p.sku || p.id)?.image || '',
      fallbackImage: localBySku.get(p.sku || p.id)?.fallbackImage || '',
    }));
    const headers = new Headers(response.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    headers.set('content-type', 'application/json; charset=utf-8');
    return new Response(JSON.stringify(merged), {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
})();
