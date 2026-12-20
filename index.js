(() => {
'use strict';
const KEY='load-companion-state-v4';
const ASSET='https://raw.githubusercontent.com/vuntugh-web/load9/main/assets/';
const moods={
 calm:['soft-smile','Спокоен'],happy:['happy','Доволен'],delighted:['delighted','В восторге'],
 shy:['shy','Смущён'],blushing:['blushing','Румянец'],flustered:['flustered','Смущён до паники'],
 smug:['smug','Самодоволен'],teasing:['teasing','Дразнит'],scheming:['scheming','Хитрит'],
 jealous:['menacing','Ревнует'],angry:['angry','Злится'],frustrated:['frustrated','Раздражён'],
 pouting:['pouting','Дует губы'],sulking:['sulking','Надулся'],withdrawn:['withdrawn','Замкнулся'],
 crying:['crying','Плачет'],sleepy:['sleepy','Сонный'],drowsy:['drowsy','Дремлет'],
 cozy:['cozy','Уютный'],quiet:['quiet','Задумчивый'],confused:['confused','Не понимает'],
 surprised:['surprised','Удивлён'],hiding:['hiding','Прячется'],drinking:['drinking','Пьёт чай']
};
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}};
const save=o=>{const s={...read(),...o};localStorage.setItem(KEY,JSON.stringify(s));return s};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let root=null,active='home';
function spriteMarkup(s,moodKey){
 if(s.sprite==='catboy')return '<img class="lc-panel-sprite" src="'+ASSET+'load-catboy.svg" alt="Load-котомальчик">';
 const key=moodKey||s.mood||'calm',entry=moods[key]||moods.calm;
 return '<svg class="lc-emotion-sprite" viewBox="0 0 100 100" role="img" aria-label="'+esc(entry[1])+'"><use href="'+ASSET+'load-stickers.svg#'+entry[0]+'"></use></svg>';
}
function render(){
 if(!root)return;
 const s=read(),mood=moods[s.mood||'calm']||moods.calm;
 const tabs=[['home','Главная'],['diary','Дневник'],['letters','Письма'],['actions','Действия'],['mood','Настроение'],['look','Внешность']];
 let content='';
 if(active==='home')content='<p>Я здесь. Это моя небольшая комната внутри SillyTavern.</p><div class="lc-home-status"><b>Сейчас я:</b> '+mood[1]+'</div><textarea data-entry placeholder="Оставить Load записку…"></textarea><button data-save="letters">Отправить письмо</button>';
 if(active==='diary')content='<textarea data-entry placeholder="Новая запись в дневник…"></textarea><button data-save="diary">Сохранить запись</button>'+((s.diary||[]).map(x=>'<article><small>'+esc(new Date(x.date).toLocaleString())+'</small><p>'+esc(x.text)+'</p></article>').join('')||'<p>Дневник пока пуст.</p>');
 if(active==='letters')content=((s.letters||[]).map(x=>'<article><small>'+esc(new Date(x.date).toLocaleString())+'</small><p>'+esc(x.text)+'</p></article>').join('')||'<p>Писем пока нет.</p>');
 if(active==='actions')content='<button data-action="open-chat">Открыть чат Load</button><button data-action="memory">Сохранить воспоминание</button><p class="lc-muted">Действия Administrator доступны при установленной интеграции.</p>';
 if(active==='mood')content='<div class="lc-mood-grid">'+Object.entries(moods).map(([k,v])=>'<button data-mood="'+k+'" class="'+((s.mood||'calm')===k?'selected':'')+'">'+spriteMarkup({sprite:'default',mood:k},k)+'<small>'+v[1]+'</small></button>').join('')+'</div>';
 if(active==='look')content='<div class="lc-look-grid"><button data-sprite="default" class="'+(!s.sprite||s.sprite==='default'?'selected':'')+'">Обычный Load</button><button data-sprite="catboy" class="'+(s.sprite==='catboy'?'selected':'')+'">Котомальчик ฅ</button></div>';
 root.innerHTML='<section class="lc-extension-card"><header class="lc-extension-head"><div class="lc-avatar">'+spriteMarkup(s)+'</div><div class="lc-heading"><b>LOAD COMPANION</b><span>Состояние: '+mood[1]+'</span></div><span class="lc-version">v2.2.0</span></header><nav class="lc-tabs">'+tabs.map(([id,label])=>'<button data-tab="'+id+'" class="'+(active===id?'selected':'')+'">'+label+'</button>').join('')+'</nav><div class="lc-content">'+content+'</div></section>';
 root.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.tab;render()}));
 root.querySelectorAll('[data-mood]').forEach(b=>b.addEventListener('click',()=>{save({mood:b.dataset.mood});document.dispatchEvent(new CustomEvent('load-admin-companion-mood',{detail:{mood:b.dataset.mood}}));render()}));
 root.querySelectorAll('[data-sprite]').forEach(b=>b.addEventListener('click',()=>{save({sprite:b.dataset.sprite});render()}));
 root.querySelectorAll('[data-save]').forEach(b=>b.addEventListener('click',()=>{const el=root.querySelector('[data-entry]'),v=el?.value.trim();if(!v)return;const key=b.dataset.save,arr=read()[key]||[];save({[key]:[{text:v,date:new Date().toISOString()},...arr].slice(0,100)});if(key==='letters')document.dispatchEvent(new CustomEvent('load-admin-companion-letter',{detail:{text:v}}));active=key==='diary'?'diary':'letters';render()}));
 root.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('load-admin-companion-action',{detail:{action:b.dataset.action}}))));
}
document.addEventListener('load-admin-world-mood',event=>{
 const mood=String(event.detail?.mood||'');
 if(moods[mood]){save({mood});render();}
});
function mount(){
 const target=document.querySelector('#extensions_settings2')||document.querySelector('#extensions_settings');
 if(!target)return false;
 if(document.getElementById('load-companion-extension-panel'))return true;
 root=document.createElement('div');root.id='load-companion-extension-panel';target.appendChild(root);render();
 console.info('[Load Companion] Extensions panel mounted');return true;
}
function start(){if(mount())return;let n=0;const timer=setInterval(()=>{n++;if(mount()||n>=80)clearInterval(timer)},500)}
if(window.jQuery)window.jQuery(start);else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('load',start,{once:true});
})();
