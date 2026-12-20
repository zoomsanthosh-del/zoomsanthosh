/* SANTHOSH AI motion/theme/news controls */
(() => {
  const themes = {
    aurora:{a:'#765cff',b:'#16e0d0',c:'#ff4ca6',bg1:'#070b1c',bg2:'#111b38'},
    neon:{a:'#ff3bf5',b:'#00eaff',c:'#b6ff00',bg1:'#09051b',bg2:'#1a1036'},
    ocean:{a:'#0878d1',b:'#42e6d0',c:'#76a8ff',bg1:'#041322',bg2:'#092b43'},
    sunset:{a:'#ff654d',b:'#ffca67',c:'#e65cff',bg1:'#1a0914',bg2:'#35172a'},
    love:{a:'#ff3d88',b:'#a84dff',c:'#ff9bbf',bg1:'#190817',bg2:'#35112e'},
    royal:{a:'#c59a3d',b:'#6146c9',c:'#5edbff',bg1:'#090b1b',bg2:'#1b1b3b'},
    cyber:{a:'#7bff00',b:'#00eaff',c:'#ff3b8d',bg1:'#030b12',bg2:'#10243a'},
    galaxy:{a:'#a855f7',b:'#38bdf8',c:'#fb7185',bg1:'#09051a',bg2:'#21103d'},
    crimson:{a:'#ff334f',b:'#ff9b45',c:'#8b5cf6',bg1:'#16070e',bg2:'#32111f'},
    ice:{a:'#9be7ff',b:'#4f8cff',c:'#ffffff',bg1:'#061321',bg2:'#102d49'}
  };
  const root = document.documentElement;
  function setTheme(name) {
    const t = themes[name] || themes.aurora;
    Object.entries({ '--sa-a':t.a,'--sa-b':t.b,'--sa-c':t.c,'--sa-bg1':t.bg1,'--sa-bg2':t.bg2 }).forEach(([k,v])=>root.style.setProperty(k,v));
    document.querySelectorAll('.sa-theme-choice').forEach(b=>b.classList.toggle('active',b.dataset.theme===name));
    try { sessionStorage.setItem('sa-theme',name); } catch(e) {}
  }
  const names = Object.keys(themes);
  let chosen;
  try {
    const previous = sessionStorage.getItem('sa-theme');
    const idx = names.indexOf(previous);
    chosen = names[(idx + 1 + names.length) % names.length];
  } catch(e) { chosen = names[Math.floor(Math.random()*names.length)]; }
  setTheme(chosen);
  document.querySelectorAll('.sa-theme-choice').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.theme)));
  // Cinematic background scene changes automatically; manual swatches remain available.
  let sceneIndex = names.indexOf(chosen);
  window.setInterval(()=>{ sceneIndex=(sceneIndex+1)%names.length; setTheme(names[sceneIndex]); }, 14500);

  const floaters = document.getElementById('sa-floaters');
  if (floaters) {
    const symbols = ['✦','✧','♡','◇','✺','·'];
    for(let i=0;i<14;i++){
      const el=document.createElement('span'); el.className='sa-floater'; el.textContent=symbols[i%symbols.length];
      el.style.setProperty('--x',(Math.random()*100)+'%');
      el.style.setProperty('--size',(9+Math.random()*17)+'px');
      el.style.setProperty('--duration',(17+Math.random()*23)+'s');
      el.style.setProperty('--delay',(-Math.random()*35)+'s');
      floaters.appendChild(el);
    }
  }

  // Configure this URL to a same-origin server endpoint returning {articles:[{title,url,source,publishedAt}]}.
  // The page does not fabricate headlines. Until configured, it shows a clear setup notice.
  const NEWS_API_URL = window.SANTHOSH_NEWS_API_URL || '';
  const list = document.getElementById('sa-news-list');
  async function loadNews(){
    if(!list) return;
    if(!NEWS_API_URL){
      list.innerHTML='<div class="sa-news-loading">Live headlines are ready to connect. Add your news API endpoint in <b>assets/js/santhosh-enhancements.js</b>.</div>';
      return;
    }
    try{
      const res=await fetch(NEWS_API_URL,{headers:{'Accept':'application/json'}});
      if(!res.ok) throw new Error('News feed unavailable');
      const data=await res.json();
      const articles=Array.isArray(data)?data:(data.articles||data.items||[]);
      if(!articles.length) throw new Error('No headlines');
      list.innerHTML='';
      articles.slice(0,8).forEach(a=>{
        const link=document.createElement('a'); link.className='sa-news-item';
        link.href=a.url||a.link||'#'; link.target='_blank'; link.rel='noopener noreferrer';
        link.textContent=a.title||'News headline';
        const meta=document.createElement('small'); meta.textContent=[a.source||a.author||'News',a.publishedAt||a.pubDate||''].filter(Boolean).join(' • ');
        link.appendChild(meta); list.appendChild(link);
      });
    }catch(e){list.innerHTML='<div class="sa-news-loading">News feed is temporarily unavailable. Please check the configured news API.</div>';}
  }
  loadNews();
  if(NEWS_API_URL) setInterval(loadNews,5*60*1000);
})();
