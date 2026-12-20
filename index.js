const KEY='load-companion-state-v1';
let root=null, launcher=null, panel=null, drag=null, moodTimer=null, observer=null;
const moods=['calm','happy','shy','jealous','annoyed','sad','sleepy','curious','smug'];
const faces={calm:'◕‿◕',happy:'≧▽≦',shy:'⁄⁄>⁄ω⁄<⁄⁄',jealous:'¬_¬',annoyed:'ಠ_ಠ',sad:'ಥ﹏ಥ',sleepy:'－ω－',curious:'◉_◉',smug:'ಡ‿ಡ'};
const labels={calm:'спокоен',happy:'доволен',shy:'смущён',jealous:'ревнует',annoyed:'раздражён',sad:'грустит',sleepy:'сонный',curious:'любопытен',smug:'самодоволен'};
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}};
const write=s=>localStorage.setItem(KEY,JSON.stringify({...read(),...s}));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setMood(m){if(!moods.includes(m))return;write({mood:m});if(launcher){launcher.querySelector('.lc-face').textContent=faces[m];launcher.title='Load — '+labels[m];}}
function addNote(){const v=panel.querySelector('#lc-note-input')?.value.trim();if(!v)return;const s=read();write({notes:[{text:v,date:new Date().toISOString()},...(s.notes||[])].slice(0,100)});renderPanel();}
function renderPanel(){if(!panel)return;const s=read();const notes=s.notes||[];const letters=s.letters||[];panel.innerHTML='<header><b>LOAD · PRIVATE SPACE</b><button data-close aria-label="Закрыть">×</button></header><nav><button data-tab="notes">Дневник</button><button data-tab="letters">Письма</button><button data-tab="actions">Действия</button><button data-tab="mood">Настроение</button></nav><section id="lc-content"><h3>Записки Load</h3><textarea id="lc-note-input" placeholder="Оставить заметку Load…"></textarea><button data-add>Сохранить заметку</button>'+notes.map(n=>'<article><small>'+new Date(n.date).toLocaleString()+'</small><p>'+esc(n.text)+'</p></article>').join('')+'</section>';
panel.querySelector('[data-close]').onclick=()=>panel.hidden=true;
panel.querySelector('[data-add]').onclick=addNote;
panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
}
function showTab(tab){const s=read(),content=panel.querySelector('#lc-content');if(!content)return;
if(tab==='notes'){content.innerHTML='<h3>Дневник</h3><textarea id="lc-note-input" placeholder="Запись…"></textarea><button data-add>Сохранить</button>'+(s.notes||[]).map(n=>'<article><small>'+new Date(n.date).toLocaleString()+'</small><p>'+esc(n.text)+'</p></article>').join('');content.querySelector('[data-add]').onclick=addNote;}
if(tab==='letters'){content.innerHTML='<h3>Коробка писем</h3>'+(s.letters||[]).map(n=>'<article><small>'+new Date(n.date).toLocaleString()+'</small><p>'+esc(n.text)+'</p></article>').join('')+'<p>Письма, оставленные Load, будут появляться здесь.</p>';}
if(tab==='actions'){content.innerHTML='<h3>Чего хочет Load</h3><div class="lc-actions"><button data-action="chat">Открыть чат Load</button><button data-action="diary">Записать воспоминание</button><button data-action="mood">Сменить настроение</button></div><p class="lc-hint">Действия передаются связанному Load Administrator, если он установлен.</p>';content.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{document.dispatchEvent(new CustomEvent('load-admin-companion-action',{detail:{action:b.dataset.action}}));if(b.dataset.action==='mood')setMood(moods[Math.floor(Math.random()*moods.length)]);});}
if(tab==='mood'){content.innerHTML='<h3>Настроение Load</h3><p>Сейчас Load '+labels[s.mood||'calm']+'</p><div class="lc-moods">'+moods.map(m=>'<button data-mood="'+m+'">'+faces[m]+'<small>'+labels[m]+'</small></button>').join('')+'</div>';content.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{setMood(b.dataset.mood);showTab('mood');});}
}
function mount(){if(document.getElementById('load-companion-root'))return;
root=document.createElement('div');root.id='load-companion-root';
launcher=document.createElement('button');launcher.id='load-companion-launcher';launcher.innerHTML='<span class="lc-face">◕‿◕</span><i></i>';launcher.title='Load';launcher.type='button';
panel=document.createElement('aside');panel.id='load-companion-panel';panel.hidden=true;
root.style.cssText='position:static;display:contents;pointer-events:none;';root.append(launcher,panel);document.body.append(root);
launcher.onclick=()=>{if(drag?.moved){drag.moved=false;return;}renderPanel();panel.hidden=!panel.hidden;};
launcher.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,left:launcher.offsetLeft,top:launcher.offsetTop,moved:false};launcher.setPointerCapture(e.pointerId);});
launcher.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;if(drag.moved){launcher.style.left=Math.max(0,Math.min(innerWidth-66,drag.left+dx))+'px';launcher.style.top=Math.max(0,Math.min(innerHeight-66,drag.top+dy))+'px';launcher.style.right='auto';launcher.style.bottom='auto';write({position:{left:launcher.style.left,top:launcher.style.top}});}});
launcher.addEventListener('pointerup',()=>{if(drag)setTimeout(()=>{drag=null;},0);});
const pos=read().position;if(pos){launcher.style.left=pos.left;launcher.style.top=pos.top;launcher.style.right='auto';launcher.style.bottom='auto';}
setMood(read().mood||'calm');
document.addEventListener('load-admin-companion-mood',e=>setMood(e.detail?.mood));
document.addEventListener('load-admin-companion-letter',e=>{const s=read();write({letters:[{text:e.detail?.text||'',date:new Date().toISOString()},...(s.letters||[])].slice(0,100)});});
document.addEventListener('load-admin-companion-control',e=>{if(e.detail?.action==='hide')root.hidden=true;if(e.detail?.action==='show')root.hidden=false;});
moodTimer=setInterval(()=>{const m=read().mood||'calm';if(Math.random()<.14)setMood(moods[(moods.indexOf(m)+1+Math.floor(Math.random()*(moods.length-1)))%moods.length]);},90000);
observer=new MutationObserver(()=>{if(root&&!root.isConnected)document.body.append(root);});observer.observe(document.documentElement,{childList:true,subtree:true});
const extMenu=document.querySelector('#extensionsMenu');if(extMenu&&!extMenu.querySelector('#load-companion-menu-entry')){const b=document.createElement('div');b.id='load-companion-menu-entry';b.className='list-group-item flex-container flexGap5 interactable';b.tabIndex=0;b.innerHTML='<i class="fa-solid fa-face-smile"></i><span>Открыть Load Companion</span>';b.onclick=()=>{root.hidden=false;renderPanel();panel.hidden=false;};extMenu.append(b);}
console.info('[Load Companion] mounted');
}
export function init(){
 console.info('[Load Companion] activate hook called');
 const start=()=>{try{mount();}catch(error){console.error('[Load Companion] mount error:',error);}};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
}
export function onDisable(){if(observer)observer.disconnect();if(moodTimer)clearInterval(moodTimer);root?.remove();root=null;launcher=null;panel=null;}

