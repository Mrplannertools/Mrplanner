(function(){
'use strict';
var LV={1:'Basic',2:'Intermediate',3:'Hard'};
var KEY='mrplanner_v1';
var DISC='Independent study aid. Not affiliated with, endorsed by or sponsored by AACE International, PMI or any certification body. Questions are original and are provided for practice only. Passing any exam is not guaranteed. Verify technical content against official sources.';

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function blank(){return {hist:[],miss:{},bm:{},dom:{}}}
function sanitize(d){
  var o=blank();
  if(!d||typeof d!=='object'||Array.isArray(d))return o;
  if(Array.isArray(d.hist)){
    o.hist=d.hist.slice(-200).filter(function(x){return x&&typeof x==='object'}).map(function(x){
      var n=Math.max(1,Math.floor(+x.n)||1);
      return {date:/^\d{4}-\d{2}-\d{2}$/.test(String(x.date))?String(x.date):'',
        mode:['practice','mock','missed','bookmarks'].indexOf(x.mode)>=0?x.mode:'practice',
        score:Math.min(n,Math.max(0,Math.floor(+x.score)||0)),n:n,
        pct:Math.min(100,Math.max(0,Math.floor(+x.pct)||0))};
    });
  }
  ['miss','bm'].forEach(function(f){
    var src=d[f];if(!src||typeof src!=='object'||Array.isArray(src))return;
    Object.keys(src).forEach(function(k){
      var i=+k;if(!Number.isInteger(i)||i<0||i>=Q.length)return;
      var v=Math.floor(+src[k]);
      if(v>0)o[f][i]=f==='miss'?Math.min(v,99):1;
    });
  });
  if(d.dom&&typeof d.dom==='object'&&!Array.isArray(d.dom)){
    Object.keys(DOM).forEach(function(k){
      var x=d.dom[k];if(!x||typeof x!=='object')return;
      var n=Math.min(100000,Math.max(0,Math.floor(+x.n)||0)),c=Math.min(n,Math.max(0,Math.floor(+x.c)||0));
      if(n>0)o.dom[k]={c:c,n:n};
    });
  }
  return o;
}
function load(){try{return sanitize(JSON.parse(localStorage.getItem(KEY)))}catch(e){return blank()}}
var store=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}}

var app=document.getElementById('app');
var S=null,timer=null;
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function fmt(ms){var s=Math.ceil(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function num(id,def,min,max){var el=document.getElementById(id);var v=el?parseInt(el.value,10):NaN;if(!isFinite(v))v=def;return Math.min(max,Math.max(min,v))}
function checked(cls){return Array.prototype.map.call(document.querySelectorAll('.'+cls+':checked'),function(c){return c.value})}

/* ---------- views ---------- */

var deferredPrompt=null;
function isStandalone(){try{return (window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone===true}catch(e){return false}}
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent||'')}
function appUrl(){return /^https?:/.test(location.href)?location.href.split('#')[0].split('?')[0].replace(/index\.html$/,''):''}
function instHTML(){
  if(isStandalone())return '<div class="mut">Mr Planner is installed on this device.</div>';
  if(deferredPrompt)return '<button class="p" data-act="install">Install app</button>';
  if(isIOS())return '<div class="mut">iPhone: tap the Share button in Safari, then <b>Add to Home Screen</b>.</div>';
  return '<div class="mut">Android: open the browser menu and tap <b>Install app</b> or <b>Add to Home screen</b>.</div>';
}
function updInst(){var el=document.getElementById('instslot');if(el)el.innerHTML=instHTML()}
function install(){
  if(!deferredPrompt)return;
  var d=deferredPrompt;
  try{d.prompt();var u=d.userChoice;if(u&&u.then)u.then(function(){deferredPrompt=null;updInst()},function(){deferredPrompt=null;updInst()})}
  catch(e){deferredPrompt=null;updInst()}
}
function shareview(){
  clearInterval(timer);
  var u=appUrl();
  app.innerHTML='<div class="row sp"><h1>Share Mr Planner</h1><button data-act="home">Back</button></div>'
  +'<div class="card" style="text-align:center"><h2>Scan to open</h2>'
  +'<img class="qr" src="qr.png" alt="QR code to open Mr Planner" width="240" height="240">'
  +'<div class="mut">Ask your friend to point their phone camera at this code, then use <b>Install app</b> or <b>Add to Home screen</b>.</div></div>'
  +'<div class="card"><h2>Or send the link</h2>'
  +'<input type="text" id="lk" readonly value="'+esc(u||'https://mrplannertools.github.io/Mrplanner/')+'">'
  +'<div class="row" style="margin-top:8px"><button data-act="copylink">Copy link</button>'
  +(navigator.share?'<button class="p" data-act="sharelink">Share</button>':'')+'</div>'
  +'<div id="lmsg" class="mut"></div></div>';
}
function copylink(){
  var el=document.getElementById('lk'),m=document.getElementById('lmsg');if(!el)return;
  var done=function(ok){if(m)m.textContent=ok?'Link copied.':'Press and hold the link to copy it.'};
  el.select();
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(el.value).then(function(){done(true)},function(){done(false)});return}
  }catch(e){}
  var ok=false;try{ok=document.execCommand('copy')}catch(e){}done(ok);
}
function sharelink(){
  var el=document.getElementById('lk');if(!el||!navigator.share)return;
  try{navigator.share({title:'Mr Planner',text:'Scheduling and project controls exam practice',url:el.value}).catch(function(){})}catch(e){}
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferredPrompt=e;updInst()});
window.addEventListener('appinstalled',function(){deferredPrompt=null;updInst()});
function home(){
  clearInterval(timer);S=null;
  var h=store.hist,tot=h.length,avg=tot?Math.round(h.reduce(function(a,b){return a+b.pct},0)/tot):0;
  var missN=Object.keys(store.miss).length,bmN=Object.keys(store.bm).length;
  var dh=Object.keys(DOM).map(function(k){
    return '<label class="dm"><input type="checkbox" class="dk" value="'+k+'" checked> '+esc(DOM[k])+' <span class="mut">('+Q.filter(function(q){return q.d===k}).length+')</span></label>';
  }).join('');
  var lh=[1,2,3].map(function(l){
    return '<label class="dm"><input type="checkbox" class="lk" value="'+l+'" checked> '+LV[l]+' <span class="mut">('+Q.filter(function(q){return q.l===l}).length+')</span></label>';
  }).join('');
  var strength=Object.keys(DOM).filter(function(k){return store.dom[k]}).map(function(k){
    var d=store.dom[k],p=Math.round(d.c/d.n*100);
    return '<div class="row sp" style="margin-top:8px"><span>'+esc(DOM[k])+'</span><b>'+p+'%</b></div><div class="bar"><i style="width:'+p+'%;background:'+(p<70?'var(--bad)':'var(--ok)')+'"></i></div>';
  }).join('');
  var rh=tot?'<div class="card"><h2>Recent sessions</h2>'+h.slice(-6).reverse().map(function(x){
    return '<div class="row sp"><span>'+esc(x.date)+' · '+esc(x.mode)+'</span><b>'+x.score+'/'+x.n+' ('+x.pct+'%)</b></div>';
  }).join('')+'</div>':'';
  app.innerHTML=
  '<div class="hero"><img class="logo" src="logo-mark.svg" alt="Mr Planner logo" width="56" height="56"><div><h1 class="ht">Mr Planner</h1><div class="hs">Scheduling &amp; project controls exam prep</div></div></div>'
  +'<div class="tiles">'
  +'<div class="tile"><b>'+tot+'</b><span>Sessions</span></div>'
  +'<div class="tile"><b>'+(tot?avg+'%':'-')+'</b><span>Average</span></div>'
  +'<div class="tile"><b>'+Q.length+'</b><span>Questions</span></div>'
  +'<div class="tile"><b>'+missN+'</b><span>To revisit</span></div></div>'
  +'<div class="card"><h2>Quick start</h2>'
  +'<div class="row">Questions <input type="number" id="cnt" min="5" max="'+Q.length+'" value="20" inputmode="numeric"> Mock minutes <input type="number" id="mins" min="5" max="300" value="30" inputmode="numeric"></div>'
  +'<div class="row" style="margin-top:12px"><button class="p big2" data-act="start" data-v="practice">Practice</button><button class="p big2" data-act="start" data-v="mock">Mock exam</button></div>'
  +'<div class="mut" style="margin-top:8px">Set the mock length and time to match the current official exam format.</div>'
  +'<details><summary>Choose domains and difficulty</summary>'
  +'<div style="margin-top:6px"><b>Domains</b>'+dh+'<div class="row"><button data-act="setdom" data-v="1">All</button><button data-act="setdom" data-v="0">None</button></div></div>'
  +'<div style="margin-top:10px"><b>Difficulty</b>'+lh+'</div></details></div>'
  +'<div class="tools">'
  +'<button data-act="memos"><span class="ti">&#128214;</span>Study memos</button>'
  +'<button data-act="calcview"><span class="ti">&#128425;</span>Calculator</button>'
  +'<button data-act="start" data-v="missed"'+(missN?'':' disabled')+'><span class="ti">&#8635;</span>Missed ('+missN+')</button>'
  +'<button data-act="start" data-v="bookmarks"'+(bmN?'':' disabled')+'><span class="ti">&#9733;</span>Saved ('+bmN+')</button></div>'
  +'<div class="card"><h2>Install &amp; share</h2><div id="instslot">'+instHTML()+'</div><div class="row" style="margin-top:10px"><button data-act="shareview">Share with friends (QR)</button></div></div>'
  +'<div class="card"><h2>Your strengths</h2>'+(strength||'<div class="mut">Finish a session to see your accuracy by domain.</div>')+'</div>'
  +rh
  +'<div class="card"><h2>Backup</h2><div class="mut">Progress is stored only on this device.</div><div class="row" style="margin-top:8px"><button data-act="backup">Backup / restore</button><button data-act="reset">Reset</button></div></div>'
  +'<div class="disc">'+esc(DISC)+'</div>';
}
function setdom(v){document.querySelectorAll('.dk').forEach(function(c){c.checked=v==='1'})}

function memos(){
  app.innerHTML='<div class="row sp"><h1>Study memos</h1><button data-act="home">Back</button></div>'
  +Object.keys(MEMOS).map(function(k){return '<div class="card"><button class="opt" data-act="memo" data-v="'+esc(k)+'"><b>'+esc(MEMOS[k].t)+'</b></button></div>'}).join('')
  +'<div class="disc">'+esc(DISC)+'</div>';
}
function memo(k){
  var m=MEMOS[k];if(!m)return memos();
  app.innerHTML='<div class="row sp"><h1>'+esc(m.t)+'</h1><button data-act="memos">Back</button></div>'
  +'<div class="card"><ul class="memo">'+m.pts.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul></div>'
  +'<div class="row"><button class="p" data-act="drill" data-v="'+esc(k)+'">Practice this domain</button></div>'
  +'<div class="disc">'+esc(DISC)+'</div>';
}
function drill(k){
  S=mk('practice',Q.filter(function(q){return q.d===k}),15,0);show();
}

function mk(mode,pool,n,mins){
  n=Math.min(Math.max(n,1),pool.length);
  var qs=shuffle(pool).slice(0,n).map(function(q){return {id:q.id,perm:shuffle([0,1,2,3]),ans:null,flag:false}});
  var s={mode:mode,qs:qs,i:0,end:mode==='mock'?Date.now()+mins*60000:0};
  clearInterval(timer);
  if(mode==='mock')timer=setInterval(tick,1000);
  return s;
}
function start(mode){
  var pool;
  if(mode==='missed')pool=Q.filter(function(q){return store.miss[q.id]>0});
  else if(mode==='bookmarks')pool=Q.filter(function(q){return store.bm[q.id]});
  else{
    var ds=checked('dk'),ls=checked('lk').map(Number);
    pool=Q.filter(function(q){return ds.indexOf(q.d)>=0&&ls.indexOf(q.l)>=0});
  }
  if(!pool.length){alert('Select at least one domain and one difficulty.');return}
  S=mk(mode,pool,num('cnt',20,1,Q.length),num('mins',30,1,300));
  show();
}
function tick(){
  if(!S||!S.end){clearInterval(timer);return}
  var r=Math.max(0,S.end-Date.now()),el=document.getElementById('tm');
  if(el)el.textContent=fmt(r);
  if(r<=0)finish(true);
}
function show(){
  var it=S.qs[S.i],q=Q[it.id],mock=S.mode==='mock',lk=!mock&&it.ans!==null;
  var nav=S.qs.map(function(x,k){return '<button class="'+(x.ans!==null?'done ':'')+(x.flag?'flag ':'')+(k===S.i?'cur':'')+'" data-act="go" data-v="'+k+'" aria-label="Question '+(k+1)+'">'+(k+1)+'</button>'}).join('');
  var ops=it.perm.map(function(oi,k){
    var c='opt';
    if(lk){if(oi===q.a)c+=' ok';else if(it.ans===oi)c+=' no'}
    else if(it.ans===oi)c+=' sel';
    return '<button class="'+c+'"'+(lk?' disabled':'')+' data-act="pick" data-v="'+oi+'">'+'ABCD'.charAt(k)+'. '+esc(q.o[oi])+'</button>';
  }).join('');
  app.innerHTML='<div class="row sp"><b>Q '+(S.i+1)+' / '+S.qs.length+'</b>'+(mock?'<b id="tm">'+fmt(Math.max(0,S.end-Date.now()))+'</b>':'')+'<span class="row"><button data-act="calc">Calc</button><button data-act="finish">Finish</button><button data-act="quit">Exit</button></span></div>'
  +'<div class="bar"><i style="width:'+((S.i+1)/S.qs.length*100)+'%"></i></div>'
  +'<div class="card"><span class="chip">'+esc(DOM[q.d])+'</span><span class="chip l'+q.l+'">'+LV[q.l]+'</span>'
  +'<p style="font-size:17px"><b>'+esc(q.q)+'</b></p>'+ops
  +(lk?'<div class="expl"><b>'+(it.ans===q.a?'Correct.':'Incorrect.')+'</b> '+esc(q.e)+'</div>':'')+'</div>'
  +'<div class="row sp"><button data-act="go" data-v="'+(S.i-1)+'"'+(S.i?'':' disabled')+'>Back</button>'
  +'<button data-act="flag">'+(it.flag?'Unflag':'Flag')+'</button>'
  +'<button data-act="bm" class="star" aria-label="Save question">'+(store.bm[q.id]?'★':'☆')+'</button>'
  +(S.i<S.qs.length-1?'<button class="p" data-act="go" data-v="'+(S.i+1)+'">Next</button>':'<button class="p" data-act="finish">Finish</button>')+'</div>'
  +(calc.open?calcHTML():'')
  +'<div class="card"><div class="nav">'+nav+'</div></div>';
  if(calc.open)updateCalc();
}
function pick(v){
  var it=S.qs[S.i],oi=+v;
  if(!(oi>=0&&oi<4))return;
  if(S.mode!=='mock'&&it.ans!==null)return;
  it.ans=oi;show();
}
function go(v){var k=+v;if(S&&k>=0&&k<S.qs.length){S.i=k;show()}}
function flag(){S.qs[S.i].flag=!S.qs[S.i].flag;show()}
function bm(){var id=S.qs[S.i].id;if(store.bm[id])delete store.bm[id];else store.bm[id]=1;save();show()}
function quit(){if(confirm('Exit this session? Progress in it will be lost.')){clearInterval(timer);home()}}
function finish(auto){
  if(!S)return;
  var un=S.qs.filter(function(x){return x.ans===null}).length;
  if(!auto&&un&&!confirm(un+' unanswered. Finish now?'))return;
  clearInterval(timer);
  var score=0,by={};
  S.qs.forEach(function(it){
    var q=Q[it.id];by[q.d]=by[q.d]||{c:0,n:0};by[q.d].n++;
    var ds=store.dom[q.d]=store.dom[q.d]||{c:0,n:0};ds.n++;
    if(it.ans===q.a){score++;by[q.d].c++;ds.c++;if(store.miss[q.id]){store.miss[q.id]--;if(store.miss[q.id]<=0)delete store.miss[q.id]}}
    else store.miss[q.id]=Math.min(99,(store.miss[q.id]||0)+1);
  });
  var n=S.qs.length,pct=Math.round(score/n*100);
  store.hist.push({date:new Date().toISOString().slice(0,10),mode:S.mode,score:score,n:n,pct:pct});
  store.hist=store.hist.slice(-200);save();
  var qs=S.qs;S=null;
  app.innerHTML='<h1>Results</h1><div class="card"><div class="big">'+pct+'%</div><div>'+score+' of '+n+' correct</div></div>'
  +'<div class="card"><h2>By domain</h2>'+Object.keys(by).map(function(k){
    var p=Math.round(by[k].c/by[k].n*100);
    return '<div class="row sp"><span>'+esc(DOM[k])+'</span><b>'+by[k].c+'/'+by[k].n+'</b></div><div class="bar"><i style="width:'+p+'%;background:'+(p<70?'var(--bad)':'var(--ok)')+'"></i></div><br>';
  }).join('')+'<div class="mut">Domains under 70% are your priority revision areas.</div></div>'
  +'<div class="card"><h2>Review</h2>'+qs.map(function(it,k){
    var q=Q[it.id],ok=it.ans===q.a;
    return '<div style="margin:12px 0"><b>'+(k+1)+'. '+esc(q.q)+'</b><br><span style="color:var('+(ok?'--ok':'--bad')+')">Your answer: '+(it.ans===null?'none':esc(q.o[it.ans]))+'</span>'+(ok?'':'<br>Correct: '+esc(q.o[q.a]))+'<div class="mut">'+esc(q.e)+'</div></div>';
  }).join('')+'</div><button class="p" data-act="home">Home</button><div class="disc">'+esc(DISC)+'</div>';
}

/* ---------- calculator (no eval) ---------- */
var calc={open:false,expr:'',out:'0',ans:'',fresh:false};
function calcEval(s){
  var i=0;
  function peek(){return s.charAt(i)}
  function number(){var st=i;while(/[0-9.]/.test(peek()))i++;var t=s.slice(st,i);if(!t||t==='.'||t.split('.').length>2)throw new Error('n');return parseFloat(t)}
  function pct(v){while(peek()==='%'){i++;v=v/100}return v}
  function prim(){if(peek()==='('){i++;var v=expr();if(peek()!==')')throw new Error('p');i++;return pct(v)}return pct(number())}
  function fac(){var c=peek();if(c==='-'){i++;return -fac()}if(c==='+'){i++;return fac()}return prim()}
  function term(){var v=fac();while(peek()==='*'||peek()==='/'){var o=s.charAt(i++),r=fac();if(o==='*')v*=r;else{if(r===0)throw new Error('d');v/=r}}return v}
  function expr(){var v=term();while(peek()==='+'||peek()==='-'){var o=s.charAt(i++),r=term();v=o==='+'?v+r:v-r}return v}
  var r=expr();
  if(i!==s.length||!isFinite(r))throw new Error('e');
  return r;
}
function calcHTML(){
  var K=[['C','C'],['(','('],[')',')'],['/','÷'],['7','7'],['8','8'],['9','9'],['*','×'],['4','4'],['5','5'],['6','6'],['-','−'],['1','1'],['2','2'],['3','3'],['+','+'],['0','0'],['.','.'],['%','%'],['=','=']];
  return '<div class="card calc"><div class="cdisp"><div id="cexp"></div><div id="cout">0</div></div><div class="keys">'
  +K.map(function(k){return '<button class="key'+(k[0]==='='?' p':'')+(/[0-9.]/.test(k[0])?'':' op')+'" data-act="ck" data-v="'+k[0]+'" aria-label="'+esc(k[1])+'">'+esc(k[1])+'</button>'}).join('')
  +'<button class="key op" data-act="ck" data-v="B" aria-label="Backspace">⌫</button><button class="key op wide" data-act="ck" data-v="ANS">Ans</button></div></div>';
}
function updateCalc(){
  var e=document.getElementById('cexp'),o=document.getElementById('cout');
  if(e)e.textContent=calc.expr.replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−');
  if(o)o.textContent=calc.out;
}
function ck(v){
  if(!/^(C|B|=|ANS|[0-9.+\-*\/()%])$/.test(String(v)))return;
  var wasFresh=calc.fresh;calc.fresh=false;
  if(v==='C'){calc.expr='';calc.out='0'}
  else if(v==='B'){calc.expr=calc.expr.slice(0,-1);if(!calc.expr)calc.out='0'}
  else if(v==='='){
    if(!calc.expr)return;
    try{var r=calcEval(calc.expr),t=String(parseFloat(r.toPrecision(12)));calc.ans=t;calc.out=t}
    catch(e){calc.out='Error'}
    calc.expr='';calc.fresh=true;
  }
  else if(v==='ANS'){if(calc.expr.length<60)calc.expr+=(calc.ans||'0')}
  else{
    if(!calc.expr&&wasFresh&&/^[+\-*\/%]$/.test(v)&&calc.ans)calc.expr=calc.ans;
    if(calc.expr.length<60)calc.expr+=v;
  }
  updateCalc();
}
function calcToggle(){calc.open=!calc.open;show()}
function calcview(){
  clearInterval(timer);
  app.innerHTML='<div class="row sp"><h1>Calculator</h1><button data-act="home">Back</button></div>'+calcHTML()
  +'<div class="mut">A simple practice calculator: + − × ÷, brackets and %. Check the official exam rules on which calculators are allowed.</div>';
  updateCalc();
}

function backup(){
  app.innerHTML='<div class="row sp"><h1>Backup</h1><button data-act="home">Back</button></div>'
  +'<div class="card"><h2>Export</h2><div class="mut">Copy this text and keep it somewhere safe.</div><textarea id="bk" readonly>'+esc(JSON.stringify(store))+'</textarea>'
  +'<div class="row"><button data-act="copy">Copy</button></div></div>'
  +'<div class="card"><h2>Restore</h2><div class="mut">Paste a backup here. It replaces current progress.</div><textarea id="rs"></textarea>'
  +'<div class="row"><button class="p" data-act="restore">Restore</button></div><div id="msg" class="mut"></div></div>';
}
function copyBk(){
  var t=document.getElementById('bk');t.select();
  var ok=false;try{ok=document.execCommand('copy')}catch(e){}
  document.getElementById('bk').blur();
  alert(ok?'Copied.':'Select the text and copy it manually.');
}
function restore(){
  var raw=document.getElementById('rs').value.trim();
  if(raw.length>500000){alert('Backup text is too large.');return}
  try{
    var d=JSON.parse(raw);
    if(!d||typeof d!=='object'||!Array.isArray(d.hist))throw new Error('x');
    if(!confirm('Replace current progress with this backup?'))return;
    store=sanitize(d);save();home();
  }catch(e){document.getElementById('msg').textContent='Not a valid backup.'}
}
function reset(){if(confirm('Delete all saved progress on this device?')){store=blank();save();home()}}

var A={calc:calcToggle,calcview:calcview,ck:ck,home:home,memos:memos,memo:memo,drill:drill,setdom:setdom,start:start,pick:pick,go:go,flag:flag,bm:bm,quit:quit,finish:function(){finish(false)},backup:backup,copy:copyBk,restore:restore,reset:reset,install:install,shareview:shareview,copylink:copylink,sharelink:sharelink};
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-act]');
  if(!t)return;
  var f=A[t.getAttribute('data-act')];
  if(typeof f==='function')f(t.getAttribute('data-v'));
});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
}
home();
})();
