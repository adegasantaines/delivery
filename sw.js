const CACHE='adega-santa-ines-v3-23';

// Instalação leve: não depende de baixar uma lista enorme de imagens para ativar.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;

  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      try{
        const network=await fetch(req);
        if(!network.ok)return network;
        let html=await network.text();

        // Botão simples: a navegação para o WhatsApp acontece no próprio toque,
        // sem temporizador, animação ou requestAnimationFrame.
        html=html.replace(/<button type="button" class="gold wide hold" id="send"[^>]*>[\s\S]*?<\/button>/,
          '<button type="submit" class="gold wide" id="send">Enviar pedido pelo WhatsApp ↗</button>');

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
