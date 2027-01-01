(() => {
  'use strict';
  if (window.__ASI_HOME_MERCH_LOADED) return;
  window.__ASI_HOME_MERCH_LOADED = true;
  const catalog = () => {
    const live = Array.isArray(window.__LIVE_CATALOG) ? window.__LIVE_CATALOG : [];
    const local = Array.isArray(window.CATALOG) ? window.CATALOG : [];
    return live.length ? live : local;
  };
  const available = () => catalog().filter(p => p && p.active !== false && p.delivery_enabled !== false && Number(p.price) > 0);
  const imageOf = p => p && (p.image || p.image_url || p.fallbackImage || p.referenceImage || '');
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  const make = (tag, className, text) => { const el = document.createElement(tag); if (className) el.className = className; if (text) el.textContent = text; return el; };
  const brands = [
    {name:'Coca-Cola',test:/coca[\s-]?cola/i,tone:'coca'},{name:'Heineken',test:/heineken/i,tone:'green'},
    {name:'Budweiser',test:/budweiser/i,tone:'red'},{name:'Corona',test:/corona/i,tone:'gold'},
    {name:'Brahma',test:/brahma/i,tone:'red'},{name:'Amstel',test:/amstel/i,tone:'red'},
    {name:'Jack Daniel’s',test:/jack daniel/i,tone:'dark'},{name:'Johnnie Walker',test:/johnnie walker/i,tone:'dark'},
    {name:'Buchanan’s',test:/buchanan/i,tone:'dark'},{name:'Tanqueray',test:/tanqueray/i,tone:'green'},
    {name:'Beefeater',test:/beefeater/i,tone:'red'},{name:'Absolut',test:/absolut/i,tone:'blue'},
    {name:'Cîroc',test:/ciroc/i,tone:'blue'},{name:'Grey Goose',test:/grey goose/i,tone:'blue'},
    {name:'Smirnoff',test:/smirnoff/i,tone:'red'},{name:'Red Bull',test:/red bull/i,tone:'blue'},
    {name:'Monster',test:/monster/i,tone:'green'},{name:'Baly',test:/\bbaly\b/i,tone:'purple'}
  ];
  const campaigns = [
    {title:'Cervejas para compartilhar',copy:'Encontre suas marcas e apresentações favoritas.',categories:['Cervejas','Fardos'],tone:'beer',icon:'🍺'},
    {title:'Rótulos especiais',copy:'Explore whiskies, gins e destilados selecionados.',categories:['Combos de vodka','Whiskies','Gins','Combos de whisky'],tone:'premium',icon:'🥃'},
    {title:'Bebidas para todos',copy:'Refrigerantes e energéticos para completar o pedido.',categories:['Refrigerantes','Energéticos'],tone:'refresh',icon:'🥤'}
  ];
  function openCategory(names) {
    const chips = [...document.querySelectorAll('#chips .chip')];
    const wanted = names.map(normalize);
    const chip = chips.find(button => wanted.includes(normalize(button.textContent)));
    if (chip) { chip.click(); document.getElementById('catalog')?.scrollIntoView({behavior:'smooth',block:'start'}); }
    else document.getElementById('catalog')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function openBrand(name) {
    const input = document.getElementById('search');
    if (!input) return;
    input.value = name;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('search',{bubbles:true}));
    document.getElementById('catalog')?.scrollIntoView({behavior:'smooth',block:'start'});
    input.focus({preventScroll:true});
  }
  function renderCampaigns() {
    const hero = document.querySelector('main .hero');
    if (!hero) return;
    let section = document.getElementById('asi-home-campaigns');
    if (!section) { section=make('section','asi-home-campaigns'); section.id='asi-home-campaigns'; section.setAttribute('aria-label','Vitrines de categorias'); (document.querySelector('main .info-strip')||hero).insertAdjacentElement('afterend',section); }
    const items = available();
    section.replaceChildren();
    const heading=make('div','asi-home-section-head');
    heading.append(make('span','asi-home-eyebrow','ESCOLHA DO SEU JEITO'),make('h2','','Encontre o que combina com o momento'));
    section.append(heading);
    const grid=make('div','asi-campaign-grid');
    campaigns.forEach(campaign=>{
      const set=campaign.categories.map(normalize);
      const products=items.filter(p=>set.includes(normalize(p.category)));
      if(!products.length)return;
      const featured=products.find(p=>imageOf(p))||products[0];
      const card=make('button','asi-campaign-card asi-campaign-'+campaign.tone);
      card.type='button'; card.setAttribute('aria-label',campaign.title+'. Ver produtos.');
      const visual=make('span','asi-campaign-visual'), url=imageOf(featured);
      if(url){const img=make('img');img.src=url;img.alt='';img.loading='lazy';img.decoding='async';visual.append(img);}else visual.textContent=campaign.icon;
      const content=make('span','asi-campaign-copy');
      content.append(make('small','','ADEGA SANTA INÊS'),make('strong','',campaign.title),make('span','',campaign.copy),make('span','asi-campaign-cta','Explorar categoria ↗'));
      card.append(visual,content); card.addEventListener('click',()=>openCategory(campaign.categories)); grid.append(card);
    });
    section.append(grid); section.hidden=grid.children.length===0;
  }
  function renderBrands() {
    const anchor=document.querySelector('main #catalog'); if(!anchor)return;
    let section=document.getElementById('asi-brand-showcase');
    if(!section){section=make('section','asi-brand-section');section.id='asi-brand-showcase';section.setAttribute('aria-label','Marcas disponíveis na Adega Santa Inês');const featured=document.querySelector('main .featured');(featured||anchor).insertAdjacentElement('afterend',section);}
    const items=available();
    const matched=brands.map(brand=>({...brand,count:items.filter(p=>brand.test.test(String(p.name||''))).length})).filter(brand=>brand.count>0);
    section.replaceChildren();
    if(!matched.length){section.hidden=true;return;}
    section.hidden=false;
    const heading=make('div','asi-home-section-head');
    heading.append(make('span','asi-home-eyebrow','MARCAS QUE VOCÊ ENCONTRA AQUI'),make('h2','','Suas marcas favoritas'),make('p','','Toque em uma marca para ver os produtos disponíveis.'));
    section.append(heading);
    const rail=make('div','asi-brand-rail');
    matched.forEach(brand=>{
      const button=make('button','asi-brand-card asi-brand-'+brand.tone);
      button.type='button';button.setAttribute('aria-label','Ver produtos '+brand.name);
      button.append(make('span','asi-brand-wordmark',brand.name),make('small','',brand.count+(brand.count===1?' produto':' produtos')));
      button.addEventListener('click',()=>openBrand(brand.name));rail.append(button);
    });
    section.append(rail);
  }
  function render() {
    if(!document.querySelector('main .hero')||!catalog().length)return false;
    renderCampaigns();renderBrands();return true;
  }
  function start() {
    if(render()) {
      const products=document.getElementById('products');
      if(products)new MutationObserver(()=>render()).observe(products,{childList:true,subtree:true});
      let attempts=0;const refresh=window.setInterval(()=>{attempts++;render();if(attempts>=12)window.clearInterval(refresh);},1500);
      return;
    }
    let attempts=0;const wait=window.setInterval(()=>{attempts++;if(render()||attempts>=30)window.clearInterval(wait);},500);
  }
  const style=make('style');style.id='asi-home-merchandising-style';style.textContent="\n.asi-home-campaigns,.asi-brand-section{margin:22px 0 28px}\n.asi-home-section-head{margin:0 0 13px}\n.asi-home-eyebrow{display:block;margin-bottom:6px;color:#95660d;font-size:10px;font-weight:850;letter-spacing:1.5px}\n.asi-home-section-head h2{margin:0;color:#252a27;font-size:clamp(20px,3vw,25px);font-weight:850;letter-spacing:-.7px;line-height:1.15}\n.asi-home-section-head p{margin:6px 0 0;color:#737c77;font-size:12px}\n.asi-campaign-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}\n.asi-campaign-card{position:relative;display:flex;align-items:center;gap:12px;min-width:0;min-height:156px;padding:14px;overflow:hidden;border:1px solid #e6e9e3;border-radius:19px;background:#fff;text-align:left;box-shadow:0 5px 17px #1b29150a;cursor:pointer}\n.asi-campaign-visual{display:grid;place-items:center;flex:0 0 38%;height:124px;overflow:hidden;border-radius:13px;background:#f3f4ef;font-size:36px}\n.asi-campaign-visual img{width:100%;height:100%;object-fit:contain;padding:5px}\n.asi-campaign-copy{display:flex;flex:1;min-width:0;flex-direction:column;align-items:flex-start;gap:5px}\n.asi-campaign-copy small{color:#8b651d;font-size:9px;font-weight:850;letter-spacing:1px}\n.asi-campaign-copy strong{color:#252c28;font-size:15px;line-height:1.2;font-weight:850}\n.asi-campaign-copy>span:not(.asi-campaign-cta){color:#69736d;font-size:11px;line-height:1.4}\n.asi-campaign-cta{margin-top:5px;color:#8b5f0b;font-size:11px;font-weight:850}\n.asi-campaign-beer{background:linear-gradient(120deg,#f1f6ef,#fff)}\n.asi-campaign-premium{background:linear-gradient(120deg,#f7f1e5,#fff)}\n.asi-campaign-refresh{background:linear-gradient(120deg,#eef4f8,#fff)}\n.asi-brand-section{padding:18px 0 4px;border-top:1px solid #e6e9e3}\n.asi-brand-rail{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}\n.asi-brand-card{display:flex;min-width:0;min-height:76px;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:10px 8px;border:1px solid #e6e9e3;border-radius:14px;background:#fff;box-shadow:0 3px 12px #17221a08;cursor:pointer}\n.asi-brand-wordmark{display:block;max-width:100%;overflow:hidden;color:#252a27;font-size:14px;font-weight:900;letter-spacing:-.35px;text-align:center;text-overflow:ellipsis;white-space:nowrap}\n.asi-brand-card small{color:#7a837e;font-size:10px}\n.asi-brand-coca .asi-brand-wordmark{color:#bd1e2d;font-family:Georgia,serif;font-size:17px;font-style:italic}\n.asi-brand-green .asi-brand-wordmark{color:#14734b}\n.asi-brand-red .asi-brand-wordmark{color:#bd2631}\n.asi-brand-blue .asi-brand-wordmark{color:#244f89}\n.asi-brand-gold .asi-brand-wordmark{color:#9a741d}\n.asi-brand-purple .asi-brand-wordmark{color:#67408a}\n.asi-brand-dark .asi-brand-wordmark{color:#343434}\n.asi-campaign-card:hover,.asi-brand-card:hover{transform:translateY(-2px);box-shadow:0 9px 22px #17221a12}\n.asi-campaign-card:focus-visible,.asi-brand-card:focus-visible{outline:3px solid #e8b12b;outline-offset:3px}\n@media(max-width:850px){.asi-campaign-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.asi-campaign-card:last-child{grid-column:1/-1}.asi-brand-rail{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media(max-width:600px){.asi-home-campaigns,.asi-brand-section{margin:18px 0 22px}.asi-campaign-grid{display:flex;overflow-x:auto;gap:10px;padding:2px 1px 10px;scroll-snap-type:x mandatory;scrollbar-width:none}.asi-campaign-grid::-webkit-scrollbar{display:none}.asi-campaign-card{flex:0 0 min(84vw,330px);min-height:132px;padding:11px;scroll-snap-align:start}.asi-campaign-visual{height:108px;flex-basis:36%}.asi-campaign-copy strong{font-size:14px}.asi-brand-rail{display:flex;overflow-x:auto;gap:9px;padding:2px 1px 9px;scroll-snap-type:x proximity;scrollbar-width:none}.asi-brand-card{flex:0 0 126px;min-height:70px;scroll-snap-align:start}.asi-brand-wordmark{font-size:13px}}\n@media(prefers-reduced-motion:reduce){.asi-campaign-card,.asi-brand-card{transition:none!important}}\n";document.head.append(style);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
// Garante a categoria Essências no filtro do catálogo, mantendo os dados vindos do Supabase.
try {
  if (Array.isArray(categories) && !categories.includes('Essências')) {
    const pos = categories.indexOf('Licores e aperitivos');
    categories.splice(pos >= 0 ? pos : categories.length, 0, 'Essências');
  }
  if (typeof renderChips === 'function') renderChips();
} catch (error) { console.warn('Não foi possível atualizar o filtro Essências:', error); }
