(() => {
'use strict';
const ID='load-companion';
const KEY='load-companion-state-v2';
const moods={calm:['◕‿◕','спокоен'],happy:['≧▽≦','доволен'],shy:['⁄⁄>⁄ω⁄<⁄⁄','смущён'],jealous:['¬_¬','ревнует'],annoyed:['ಠ_ಠ','раздражён'],sad:['ಥ﹏ಥ','грустит'],sleepy:['－ω－','сонный'],curious:['◉_◉','любопытен'],smug:['ಡ‿ಡ','самодоволен']};
let launcher,panel,drag=null;
const state=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}};
const save=x=>localStorage.setItem(KEY,JSON.stringify({...state(),...x}));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderSprite(){if(!launcher)return;const s=state();if(s.sprite==='catboy'){launcher.innerHTML='<img class="lc-sprite-img" src="https://raw.githubusercontent.com/vuntugh-web/load9/main/assets/load-catboy.svg" alt="Load — котомальчик">';launcher.title='Load — котомальчик';}else{launcher.textContent=moods[s.mood||'calm']?.[0]||'◕‿◕';launcher.title='Load — '+(moods[s.mood||'calm']?.[1]||'спокоен');}}
function mood(name){const s=moods[name]?name:'calm';save({mood:s});renderSprite();}
function show(tab='home'){
 const s=state();panel.hidden=false;
 const notes=s.notes||[],letters=s.letters||[];
 const nav='<nav><button data-tab="home">Главная</button><button data-tab="notes">Дневник</button><button data-tab="letters">Письма</button><button data-tab="actions">Действия</button><button data-tab="mood">Настроение</button><button data-tab="look">Внешность</button></nav>';
 let body='';
 if(tab==='home')body='<h3>Я здесь.</h3><p>Можешь оставить мне записку. Я сохраню её в своей комнате.</p><textarea id="lc-input" placeholder="Написать Load…"></textarea><button id="lc-save">Сохранить</button>';
 if(tab==='notes')body='<h3>Дневник</h3><textarea id="lc-input" placeholder="Новая запись…"></textarea><button id="lc-save">Сохранить запись</button>'+notes.map(n=>'<article><small>'+esc(new Date(n.date).toLocaleString())+'</small><p>'+esc(n.text)+'</p></article>').join('');
 if(tab==='letters')body='<h3>Коробка писем</h3>'+(letters.map(n=>'<article><small>'+esc(new Date(n.date).toLocaleString())+'</small><p>'+esc(n.text)+'</p></article>').join('')||'<p>Пока писем нет.</p>');
 if(tab==='actions')body='<h3>Что я хочу сделать</h3><button data-action="open-chat">Открыть мой чат</button><button data-action="memory">Сохранить воспоминание</button><p>Действия, требующие Administrator, передаются ему, если он установлен.</p>';
 if(tab==='mood')body='<h3>Моё настроение</h3><div class="lc-moods">'+Object.entries(moods).map(([k,v])=>'<button data-mood="'+k+'">'+v[0]+'<small>'+v[1]+'</small></button>').join('')+'</div>';
 if(tab==='look')body='<h3>Мой образ</h3><p>Выбери, каким я буду появляться на экране.</p><div class="lc-looks"><button data-sprite="default">Обычный Load</button><button data-sprite="catboy">Котомальчик ฅ</button></div>';
 panel.innerHTML='<header><b>LOAD · PRIVATE SPACE</b><button id="lc-close">×</button></header>'+nav+'<main>'+body+'</main>';
 panel.querySelector('#lc-close').onclick=()=>panel.hidden=true;
 panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>show(b.dataset.tab));
 const saveBtn=panel.querySelector('#lc-save');if(saveBtn)saveBtn.onclick=()=>{const v=panel.querySelector('#lc-input').value.trim();if(!v)return;const k=tab==='notes'?'notes':'letters';save({[k]:[{text:v,date:new Date().toISOString()},...(state()[k]||[])].slice(0,100)});show(tab);};
 panel.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{mood(b.dataset.mood);show('mood');});
 panel.querySelectorAll('[data-sprite]').forEach(b=>b.onclick=()=>{save({sprite:b.dataset.sprite});renderSprite();show('look');});
 panel.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{document.dispatchEvent(new CustomEvent('load-admin-companion-action',{detail:{action:b.dataset.action}}));if(b.dataset.action==='memory')show('notes');});
}
function mount(){
 if(!document.body)return false;
 if(document.getElementById('lc-floating-load'))return true;
 launcher=document.createElement('button');launcher.id='lc-floating-load';launcher.type='button';launcher.setAttribute('aria-label','Открыть Load');
 panel=document.createElement('section');panel.id='lc-private-menu';panel.hidden=true;
 document.body.append(launcher,panel);
 const saved=state().position;if(saved){launcher.style.left=saved.x;launcher.style.top=saved.y;launcher.style.right='auto';launcher.style.bottom='auto';}
 mood(state().mood||'calm');
 launcher.addEventListener('click',()=>{if(drag?.moved){drag.moved=false;return;}show('home');});
 launcher.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,left:launcher.getBoundingClientRect().left,top:launcher.getBoundingClientRect().top,moved:false};launcher.setPointerCapture(e.pointerId);});
 launcher.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>7)drag.moved=true;if(drag.moved){const x=Math.max(0,Math.min(innerWidth-64,drag.left+dx)),y=Math.max(0,Math.min(innerHeight-64,drag.top+dy));launcher.style.left=x+'px';launcher.style.top=y+'px';launcher.style.right='auto';launcher.style.bottom='auto';save({position:{x:x+'px',y:y+'px'}});}});
 launcher.addEventListener('pointerup',()=>{if(drag)setTimeout(()=>drag=null,80);});
 document.addEventListener('load-admin-companion-mood',e=>mood(e.detail?.mood));
 document.addEventListener('load-admin-companion-letter',e=>save({letters:[{text:e.detail?.text||'',date:new Date().toISOString()},...(state().letters||[])].slice(0,100)}));
 document.addEventListener('load-admin-companion-control',e=>{if(e.detail?.action==='hide'){launcher.hidden=true;panel.hidden=true;}if(e.detail?.action==='show')launcher.hidden=false;});
 console.info('[Load Companion] mounted successfully');
 return true;
}
function start(){if(mount())return;let tries=0;const timer=setInterval(()=>{tries++;if(mount()||tries>40)clearInterval(timer);},250);}
if(window.jQuery)window.jQuery(start);else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('load',start,{once:true});
})();