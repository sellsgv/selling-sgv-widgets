(() => {
  'use strict';

  const CONFIG = {
    mode:'floating',        // "floating" or "inline"
    side:'left',            // "left" or "right"
    bottom:22,
    defaultSource:'google', // "google" or "zillow"
    business:'Jackie Lee | Selling SGV',
    websiteReviewsUrl:'https://www.selling-sgv.com/reviews',
    theme:{teal:'#183F3E', dark:'#18312E', paper:'#FAF7F1', gold:'#A66D13'}
  };

  // Capture the URL synchronously; script assets are relative to this file.
  const scriptURL = new URL(document.currentScript.src);
  const assetURL = file => new URL(file, scriptURL).href;
  let SOURCES, widgetCSS;

  async function getAsset(file, type) {
    const response = await fetch(assetURL(file), {credentials:'omit'});
    if (!response.ok) throw new Error(file + ': HTTP ' + response.status);
    return response[type]();
  }

  async function boot() {
    if (document.getElementById('selling-sgv-combined-reviews-host')) return;
    try {
      const [css, google, zillow] = await Promise.all([
        getAsset('styles.css','text'),
        getAsset('google-reviews.json','json'),
        getAsset('zillow-reviews.json','json')
      ]);
      // Fail safely instead of showing incorrect ratings or counts.
      for (const model of [google,zillow]) {
        if (!model || typeof model.name !== 'string' ||
            !Number.isFinite(model.rating) || !Number.isInteger(model.reviewCount) ||
            !Array.isArray(model.reviews) || !model.reviews.every(r =>
              r && typeof r.name === 'string' && typeof r.date === 'string' &&
              typeof r.text === 'string' && ['original','testimonial','summary','link'].includes(r.kind)
            )) throw new Error('Invalid review data');
      }
      SOURCES = {google,zillow};
      widgetCSS = css;
      init();
    } catch (error) {
      console.warn('Selling SGV reviews could not load.', error);
      // No fabricated data if an external asset is unavailable.
      if (!document.getElementById('selling-sgv-combined-reviews-host')) {
        const fallback = document.createElement('a');
        fallback.id = 'selling-sgv-combined-reviews-host';
        fallback.href = CONFIG.websiteReviewsUrl;
        fallback.textContent = 'Client reviews';
        Object.assign(fallback.style,{
          position:'fixed',bottom:'22px',left:'18px',zIndex:'2147483000',
          padding:'12px 16px',background:'#183F3E',color:'#fff',
          borderRadius:'10px',font:'bold 14px Arial,sans-serif',textDecoration:'none'
        });
        document.body.append(fallback);
      }
    }
  }

  function init() {
    if (document.getElementById('selling-sgv-combined-reviews-host')) return;
    const host=document.createElement('div');
    host.id='selling-sgv-combined-reviews-host';
    host.dataset.mode=CONFIG.mode;
    const side=CONFIG.side==='right'?'right':'left';
    const bottom=Math.max(8,Number(CONFIG.bottom)||22);
    if(CONFIG.mode==='inline'){
      Object.assign(host.style,{display:'block',width:'100%',boxSizing:'border-box',padding:'10px'});
    }else{
      Object.assign(host.style,{position:'fixed',zIndex:'2147483000',bottom:`max(${bottom}px,env(safe-area-inset-bottom))`,[side]:`max(18px,env(safe-area-inset-${side}))`,width:'max-content',maxWidth:'calc(100vw - 36px)',pointerEvents:'none'});
    }
    const root=host.attachShadow({mode:'open'});
    const style=document.createElement('style');
    host.style.setProperty('--sgv-bottom',bottom+'px');
    host.style.setProperty('--sgv-align',side==='right'?'flex-end':'flex-start');
    for(const [name,value] of Object.entries(CONFIG.theme))host.style.setProperty('--sgv-'+name,value);
    style.textContent=widgetCSS;
    root.append(style);
    const shell=document.createElement('div');
    shell.className='shell'+(CONFIG.mode==='inline'?' inline':'');
    const mark=(key)=>key==='google'?'<span class="mark g-mark" aria-hidden="true"><span class="g-letter">G</span></span>':'<span class="mark z-mark" aria-hidden="true">Z</span>';
    const tab=(key)=>`<button type="button" class="source-tab" id="source-${key}" data-key="${key}" role="tab" aria-selected="false" aria-controls="source-review-content" tabindex="-1">${mark(key)}<span class="tab-info"><span class="tab-title"></span><span class="tab-rating"><strong></strong><span class="tab-stars"></span></span><span class="tab-count"></span></span></button>`;
    shell.innerHTML=`
      <section class="panel" id="sgv-combined-panel" role="region" aria-labelledby="sgv-combined-title" hidden>
        <header class="panel-head">
          <div class="brand"></div><button type="button" class="close" aria-label="Close client reviews">×</button>
          <h2 id="sgv-combined-title" class="heading">What our clients say</h2>
        </header>
        <div class="platforms" role="tablist" aria-label="Review platforms">${tab('google')}${tab('zillow')}</div>
        <div class="content" id="source-review-content" role="tabpanel" aria-labelledby="source-google">
          <div class="toolbar">
            <div class="controls">
              <label class="search"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 5 5"></path></svg><input type="search" aria-label="Search reviews" placeholder="Search client reviews"></label>
              <select class="sort" aria-label="Sort reviews"><option value="newest">Newest</option><option value="oldest">Oldest</option></select>
            </div>
            <div class="meta"><span class="display-count" aria-live="polite"></span><span class="snapshot"></span></div>
          </div>
          <div class="list" tabindex="0" aria-label="Selected client reviews"></div>
          <footer class="footer">
            <a class="source-link" target="_blank" rel="noopener noreferrer"><span class="source-mark"></span><span class="source-label"></span><span aria-hidden="true">↗</span></a>
            <div class="footer-note"><a class="website-link" target="_blank" rel="noopener noreferrer">More Selling SGV testimonials ↗</a></div>
          </footer>
        </div>
      </section>
      <button type="button" class="badge" aria-expanded="false" aria-controls="sgv-combined-panel">
        <span class="badge-main">
          <span class="badge-top"><span class="badge-label">Client reviews</span><span class="badge-stars" aria-hidden="true">★★★★★</span></span>
          <span class="badge-metrics"><span class="badge-metric badge-google">${mark('google')}<span class="metric-value"></span></span><span class="badge-metric badge-zillow">${mark('zillow')}<span class="metric-value"></span></span></span>
        </span><span class="chevron" aria-hidden="true">⌃</span>
      </button>
    `;
    root.append(shell);
    const $=q=>root.querySelector(q);
    const panel=$('.panel'),badge=$('.badge'),close=$('.close'),list=$('.list'),search=$('.search input'),sort=$('.sort'),content=$('.content');
    const keys=['google','zillow'];
    let active=keys.includes(CONFIG.defaultSource)?CONFIG.defaultSource:'google';
    const state={google:{query:'',sort:'newest'},zillow:{query:'',sort:'newest'}};
    const dateFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
    const formatDate=x=>{const d=new Date(x);return isNaN(d)?'':dateFormat.format(d)};
    function stars(el,value){
      const rounded=Math.max(0,Math.min(5,Math.round(Number(value))));
      el.textContent='★'.repeat(rounded)+'☆'.repeat(5-rounded);
      el.setAttribute('role','img');el.setAttribute('aria-label',value+' out of 5 stars');
    }
    function renderBadgeAndTabs(){
      for(const key of keys){
        const model=SOURCES[key],t=$('#source-'+key);
        t.querySelector('.tab-title').textContent=model.name;
        t.querySelector('.tab-rating strong').textContent=model.rating.toFixed(1);
        stars(t.querySelector('.tab-stars'),model.rating);
        t.querySelector('.tab-count').textContent=model.reviewCount+' reviews';
        $('.badge-'+key+' .metric-value').textContent=model.rating.toFixed(1)+' ('+model.reviewCount+')';
      }
      // Only show five-star decoration when both separately display 5.0.
      $('.badge-stars').hidden=!keys.every(key=>SOURCES[key].rating===5);
      const labels=keys.map(key=>SOURCES[key].name+' '+SOURCES[key].rating.toFixed(1)+' out of 5, '+SOURCES[key].reviewCount+' reviews');
      badge.setAttribute('aria-label','Client reviews. '+labels.join('. ')+'. '+(panel.hidden?'Open':'Close')+' reviews.');
    }
    function renderList(){
      const model=SOURCES[active],query=state[active].query.trim().toLowerCase();
      const matched=model.reviews.filter(r=>[r.name,r.text,r.summary||'',r.date,r.transaction||'',r.location||''].join(' ').toLowerCase().includes(query));
      matched.sort((a,b)=>state[active].sort==='oldest'?a.date.localeCompare(b.date):b.date.localeCompare(a.date));
      const kind='reviews';
      $('.display-count').textContent=query?`${matched.length} of ${model.reviews.length} ${kind}`:`${matched.length} selected ${kind}`;
      $('.snapshot').textContent='Checked '+formatDate(model.asOf);
      list.setAttribute('aria-label','Selected '+model.name+' '+kind);
      list.replaceChildren();
      if(!matched.length){
        const p=document.createElement('div');p.className='empty';p.textContent='No matching '+model.name+' reviews. Try another search.';list.append(p);return;
      }
      const fragment=document.createDocumentFragment();
      for(const [index,r] of matched.entries()){
        const card=document.createElement('article');card.className='review';
        const top=document.createElement('div');top.className='review-top';
        const avatar=document.createElement('span');avatar.className='avatar';avatar.setAttribute('aria-hidden','true');avatar.textContent=r.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]||'').join('').toUpperCase();
        const person=document.createElement('div');person.className='person';
        const name=document.createElement('h3');name.className='name';name.textContent=r.name;
        const date=document.createElement('div');date.className='date';date.textContent=formatDate(r.date);
        person.append(name,date);
        const details=[r.transaction?'('+r.transaction+')':'',r.location].filter(Boolean).join(' · ');
        if(details){const meta=document.createElement('div');meta.className='transaction';meta.textContent=details;person.append(meta);}
        top.append(avatar,person);card.append(top);
        if(r.rating!==null){const star=document.createElement('div');star.className='stars';stars(star,r.rating);card.append(star);}
        // Review text is the primary content. Never treat a paraphrase as the original.
        if(['original','testimonial'].includes(r.kind)&&r.text.trim()){
          const text=document.createElement('p');text.className='original';text.textContent=r.text;card.append(text);
          if(r.kind==='testimonial'){
            const note=document.createElement('div');note.className='provenance';
            note.textContent='Client testimonial as published on Selling SGV; Zillow wording may differ.';
            card.append(note);
          }
        }else{
          const link=document.createElement('a');link.className='original-link';link.href=model.url;link.target='_blank';link.rel='noopener noreferrer';
          link.textContent='Read original review on '+model.name+' ↗';card.append(link);
          const note=document.createElement('div');note.className='provenance';note.textContent='Full review text not available in this widget.';card.append(note);
        }
        const summary=r.summary||(r.kind==='summary'?r.text:'');
        if(summary&&summary.trim()){
          const toggle=document.createElement('button');toggle.type='button';toggle.className='summary-toggle';
          const triangle=document.createElement('span');triangle.className='triangle';triangle.setAttribute('aria-hidden','true');triangle.textContent='▸';
          const label=document.createElement('span');label.textContent='Show summary';
          const box=document.createElement('div');box.className='summary-box';box.id='review-summary-'+active+'-'+index;box.hidden=true;
          const title=document.createElement('div');title.className='summary-title';title.textContent='AI summary';
          const paragraph=document.createElement('p');paragraph.textContent=summary;box.append(title,paragraph);
          toggle.append(triangle,label);toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',box.id);
          toggle.addEventListener('click',()=>{box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',String(!box.hidden));label.textContent=box.hidden?'Show summary':'Hide summary';});
          card.append(toggle,box);
        }
        fragment.append(card);
      }
      list.append(fragment);list.scrollTop=0;
    }
    function selectSource(key,focus=false){
      if(!keys.includes(key))return;
      active=key;
      for(const k of keys){const t=$('#source-'+k);t.setAttribute('aria-selected',String(k===key));t.tabIndex=k===key?0:-1;}
      content.setAttribute('aria-labelledby','source-'+key);
      search.value=state[key].query;sort.value=state[key].sort;
      const model=SOURCES[key];
      search.placeholder='Search '+model.name+' reviews';
      $('.source-link').href=model.url;
      $('.source-mark').innerHTML=mark(key);
      $('.source-label').textContent='Read all reviews on '+model.name;
      renderList();
      if(focus)$('#source-'+key).focus({preventScroll:true});
    }
    function setOpen(open,restore=true){
      if(CONFIG.mode==='inline')open=true;
      panel.hidden=!open;badge.setAttribute('aria-expanded',String(open));renderBadgeAndTabs();
      if(open&&CONFIG.mode!=='inline')close.focus({preventScroll:true});
      else if(!open&&restore)badge.focus({preventScroll:true});
    }
    $('.brand').textContent=CONFIG.business;
    $('.website-link').href=CONFIG.websiteReviewsUrl;
    for(const key of keys){
      $('#source-'+key).addEventListener('click',()=>selectSource(key));
      $('#source-'+key).addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        selectSource(e.key==='Home'?'google':e.key==='End'?'zillow':key==='google'?'zillow':'google',true);
      });
    }
    badge.addEventListener('click',()=>setOpen(panel.hidden));
    close.addEventListener('click',()=>setOpen(false));
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&CONFIG.mode!=='inline'){e.preventDefault();e.stopPropagation();setOpen(false);}});
    search.addEventListener('input',()=>{state[active].query=search.value;renderList();});
    sort.addEventListener('change',()=>{state[active].sort=sort.value;renderList();});
    selectSource(active);setOpen(CONFIG.mode==='inline',false);
    document.body.append(host);

    // Optional independent, credential-free feeds. Keep snapshot if unavailable.
    function valid(data){
      return data&&Number.isFinite(data.rating)&&data.rating>=0&&data.rating<=5&&Number.isInteger(data.reviewCount)&&data.reviewCount>=0&&typeof data.asOf==='string'&&!isNaN(new Date(data.asOf))&&Array.isArray(data.reviews)&&data.reviews.every(r=>r&&typeof r.name==='string'&&r.name.trim()&&typeof r.date==='string'&&!isNaN(new Date(r.date))&&typeof r.text==='string'&&['summary','original','testimonial','link'].includes(r.kind)&&(r.summary===undefined||typeof r.summary==='string')&&(r.rating===null||Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5)&&(r.transaction===undefined||typeof r.transaction==='string')&&(r.location===undefined||typeof r.location==='string'));
    }
    for(const key of keys){
      const model=SOURCES[key];if(!model.dataUrl)continue;
      let url;
      try{url=new URL(model.dataUrl);if(url.protocol!=='https:')throw Error('HTTPS required');}
      catch(e){console.warn('Selling SGV '+model.name+' feed disabled:',e.message);continue;}
      fetch(url.href,{credentials:'omit',cache:'no-store',headers:{Accept:'application/json'}})
        .then(r=>{if(!r.ok)throw Error('Feed unavailable');return r.json();})
        .then(data=>{if(!valid(data))throw Error('Invalid review data');Object.assign(model,{rating:data.rating,reviewCount:data.reviewCount,asOf:data.asOf,reviews:data.reviews});renderBadgeAndTabs();if(active===key)selectSource(key);})
        .catch(e=>console.warn('Selling SGV '+model.name+' feed not loaded; dated snapshot remains visible.',e.message));
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
