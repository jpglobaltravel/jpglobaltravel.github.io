/* JP Global Travel — narrow-screen language navigation and video control clearance. */
(function(){
  'use strict';
  const header=document.querySelector('body > header');
  const names={es:'Español',en:'English',pt:'Português',fr:'Français',it:'Italiano',de:'Deutsch',zh:'简体中文',ru:'Русский',tr:'Türkçe',ja:'日本語',ko:'한국어'};
  const labels={es:'Idioma',en:'Language',pt:'Idioma',fr:'Langue',it:'Lingua',de:'Sprache',zh:'语言',ru:'Язык',tr:'Dil',ja:'言語',ko:'언어'};
  const locale=(document.documentElement.lang||'es').split('-')[0];
  if(header){
    const anchors=[...header.querySelectorAll('a[hreflang]')];
    if(anchors.length>1 && anchors.every(a=>a.parentElement===anchors[0].parentElement)){
      const parent=anchors[0].parentElement, select=document.createElement('select');
      select.className='jp-visual-language';select.setAttribute('aria-label',labels[locale]||labels.es);
      anchors.forEach(a=>{const code=a.hreflang.split('-')[0];const option=document.createElement('option');option.value=a.href;option.textContent=names[code]||a.textContent.trim();option.selected=a.getAttribute('aria-current')==='page'||code===locale;select.appendChild(option)});
      select.addEventListener('change',()=>location.assign(select.value));
      parent.appendChild(select);parent.classList.add('jp-language-switch-ready');
    }
  }
  const video=document.querySelector('#jp-brand-film video'), wa=document.querySelector('.jp-whatsapp');
  if(video&&wa){
    let queued=false;
    function update(){queued=false;const r=video.getBoundingClientRect();const clear=matchMedia('(max-width:700px)').matches&&r.bottom>innerHeight-100&&r.bottom<innerHeight+110&&r.top<innerHeight;wa.classList.toggle('jp-video-controls-clear',clear)}
    function queue(){if(!queued){queued=true;requestAnimationFrame(update)}}
    addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});video.addEventListener('loadedmetadata',queue);queue();
  }
})();
