/* The clothing shop inside the OOTD town (옷장 마을).
   - Today's outfits (men's and women's) stand on mannequins; the project refreshes them every morning in
     quest-world-data files/ootd/shop/today.json (+ a big mannequin picture and a tiny pixel one per outfit).
   - The fitting room is the whole wardrobe inside the game: drag a piece of clothing onto the character to wear it,
     drag it off to take it off. Its pictures come in one bundle, files/ootd/shop/closet.json, loaded only when opened.
   Everything is read through PLNT_CHAT (the private store needs the player's own token). */
window.PLNT_SHOP_INIT=function(G){
"use strict";
var CHAT=G.chat,TODAY_PATH="files/ootd/shop/today.json";
var css=document.createElement("style");
css.textContent=[
"#shopWin{position:absolute;left:.4em;top:2.3em;z-index:4;padding:.25em .4em .35em;font-size:.62em;line-height:1.4;max-width:15em}",
"#shopWin[hidden],#shop[hidden]{display:none}",
"#shopWin b{display:block;font-weight:400;color:var(--red)}",
"#shopWin .row{display:flex;gap:.3em;margin-top:.2em}",
"#shopWin button{flex:1;background:#fff;border:.12em solid var(--ink-2);padding:.15em .1em 0;display:flex;flex-direction:column;align-items:center;min-width:0}",
"#shopWin button img{height:5.2em;width:auto;image-rendering:auto}",
"#shopWin button span{font-size:.85em}",
"#shopWin .sub{color:var(--line);font-size:.85em}",
"#shopWin .fit{display:block;width:100%;margin-top:.25em;background:var(--ink-2);color:#fff;border:0;padding:.15em}",
"@media (max-width:700px){#shopWin{font-size:.75em}#shopWin button img{height:4.2em}}",
".typing #shopWin{display:none}",
"#shop{position:absolute;inset:0;z-index:11;display:flex;align-items:center;justify-content:center;background:rgba(15,16,32,.82);padding:.4em;touch-action:none}",
"#shopCase{width:min(100%,44em);height:min(100%,40em);display:flex;flex-direction:column;padding:.4em .5em;gap:.3em;font-size:.62em;line-height:1.4}",
"#shopHead{display:flex;align-items:center;gap:.4em}",
"#shopHead h2{flex:1;margin:0;font-size:1.15em;font-weight:400;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}",
"#shopHead button,#shopSide button,#shopFoot button{background:var(--ink-2);color:#fff;border:.12em solid var(--ink);padding:.2em .6em}",
"#shopHead button[aria-pressed=true]{background:var(--gold);color:var(--ink)}",
"#shopMid{flex:1;min-height:0;display:flex;gap:.4em;align-items:stretch;justify-content:center}",
"#shopSide,#shopSide2{display:flex;flex-direction:column;gap:.35em;justify-content:center;min-width:5.6em;flex:none}","#shopSide button,#shopSide2 button{white-space:nowrap}",
"#shopSide2 button{background:#fff;color:var(--ink-2);border:.12em solid var(--ink-2);padding:.2em .4em}",
"#shopStageWrap{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(90deg,#f6ecd2 0 1.4em,#f2c9a0 1.4em 1.5em);border:.15em solid var(--ink-2);position:relative;overflow:hidden}",
"#shopStageWrap.drop{outline:.25em solid var(--gold);outline-offset:-.25em}",
"#shopStageWrap::after{content:'';position:absolute;left:0;right:0;bottom:0;height:14%;background:#c99a5b;border-top:.15em solid #5f3b20;z-index:0}",
"#shopStage{position:relative;height:96%;aspect-ratio:1017/1516;max-width:100%;z-index:1}",
"#shopStage img{position:absolute;user-select:none;-webkit-user-select:none;-webkit-user-drag:none}",
"#shopStage img.lay{cursor:grab}",
"#shopStage img.look{inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom}",
"#shopStage img.pop{animation:shpop .28s ease-out}",
"@keyframes shpop{0%{transform:scale(1.08)}100%{transform:none}}",
"#shopInfo{flex:0 1 auto;max-height:42%;overflow:auto;background:#fff;border:.12em solid var(--ink-2);padding:.25em .5em}",
"#shopInfo p{margin:0}",
"#shopInfo .k{color:var(--line)}",
"#shopChips{display:flex;gap:.3em;overflow-x:auto;flex:none;scrollbar-width:none}",
"#shopChips button{flex:none;background:#fff;border:.12em solid var(--ink-2);padding:.1em .6em;color:var(--ink-2)}",
"#shopChips button[aria-selected=true]{background:var(--ink-2);color:#fff}",
"#shopStrip{display:flex;gap:.35em;overflow-x:auto;overflow-y:hidden;flex:none;height:6.6em;padding:.15em .05em;touch-action:pan-x}",
"#shopStrip button{flex:none;width:5.6em;height:100%;background:#fff;border:.12em solid var(--ink-2);padding:.15em;display:flex;flex-direction:column;align-items:center;justify-content:space-between;touch-action:pan-x}",
"#shopStrip button img{flex:1;min-height:0;max-width:100%;object-fit:contain;pointer-events:none}",
"#shopStrip button span{font-size:.8em;line-height:1.2;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}",
"#shopStrip button.on{background:#fff6c9;border-color:var(--red);box-shadow:inset 0 0 0 .12em var(--gold)}",
"#shopStrip button.kb{outline:.18em solid var(--red)}",
"#shopFoot{display:flex;justify-content:space-between;gap:.4em;flex:none;color:var(--line);font-size:.85em}",
".shGhost{position:fixed;z-index:99;pointer-events:none;opacity:.95;transform:translate(-50%,-50%) rotate(-3deg);filter:drop-shadow(0 6px 8px rgba(0,0,0,.35))}",
"#shopMsg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:1em;color:var(--ink-2);z-index:2}",
"@media (max-width:700px){#shopCase{font-size:.75em;height:100%}#shopSide,#shopSide2{min-width:0}#shopSide button,#shopSide2 button{padding:.3em .25em;font-size:.9em}#shopStrip{height:6em}}",
"@media (hover:none),(pointer:coarse){#shopKeys{display:none}}"
].join("\n");
document.head.appendChild(css);

function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function btn(text,fn,cls){var b=el("button",cls,text);b.type="button";b.tabIndex=-1;b.addEventListener("click",fn);return b}
var GKO={male:"남자",female:"여자"};

/* ---------- today's outfits ---------- */
var today=null,todayAt=0,todayLoading=null,sprites={},bigUrl={};
function json(path,fresh){return CHAT.fileUrl(path,fresh).then(function(u){return fetch(u)}).then(function(r){return r.json()})}
function img(url){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=url})}
function canRead(){return!!CHAT&&CHAT.access()!=="none"}
function loadToday(force){
  if(!canRead())return Promise.resolve(null);
  if(todayLoading)return todayLoading;
  if(today&&!force&&Date.now()-todayAt<10*60*1000)return Promise.resolve(today);
  todayLoading=json(TODAY_PATH,true).then(function(d){
    todayLoading=null;if(!d||typeof d!=="object")return today;
    var changed=!today||today.v!==d.v;today=d;todayAt=Date.now();
    ["male","female"].forEach(function(g){var o=d[g];if(!o||!o.px)return;
      if(changed||!sprites[g])CHAT.fileUrl(o.px).then(img).then(function(i){sprites[g]=i},function(){});
      CHAT.fileUrl(o.img).then(function(u){bigUrl[g]=u;drawWin()},function(){})});
    drawWin();return d;
  },function(){todayLoading=null;return today});
  return todayLoading;
}
function md(date){var p=String(date||"").split("-");return p.length===3?Number(p[1])+"/"+Number(p[2]):""}
function wx(w){if(!w)return"";var s="";if(w.tmin!=null&&w.tmax!=null)s=Math.round(w.tmin)+"~"+Math.round(w.tmax)+"°C";if(w.rain_pct)s+=(s?" · ":"")+"비 "+w.rain_pct+"%";return s}

/* The small "shop window" box shown while inside: both outfits at a glance. */
var win=el("div","box");win.id="shopWin";win.hidden=true;G.stage.appendChild(win);
var winOn=false;
function drawWin(){
  if(!winOn){win.hidden=true;return}
  win.hidden=false;win.textContent="";
  if(!canRead()){win.appendChild(el("b",null,"오늘의 OOTD"));win.appendChild(el("span","sub","메뉴 → 연결하기로 토큰을 넣으면 마네킹에 오늘 코디가 입혀져요."));return}
  if(!today){win.appendChild(el("b",null,"오늘의 OOTD"));win.appendChild(el("span","sub",todayLoading?"불러오는 중…":"아직 올라온 코디가 없어요."));return}
  var w=(today.male||today.female||{}).weather;
  win.appendChild(el("b",null,"오늘의 OOTD · "+md(today.date)));
  if(wx(w))win.appendChild(el("span","sub",wx(w)));
  var row=el("div","row");
  ["male","female"].forEach(function(g){if(!today[g])return;var b=btn("",function(){look(g)});
    if(bigUrl[g]){var i=el("img");i.src=bigUrl[g];i.alt=GKO[g]+" 마네킹";b.appendChild(i)}else b.appendChild(el("span",null,"…"));
    b.appendChild(el("span",null,GKO[g]));row.appendChild(b)});
  win.appendChild(row);
  win.appendChild(btn("피팅룸(옷장) 열기",function(){fit(null)},"fit"));
}

/* ---------- the overlay: mannequin close-up and fitting room ---------- */
var ov=el("section");ov.id="shop";ov.hidden=true;ov.setAttribute("aria-label","옷가게");
ov.innerHTML='<div id="shopCase" class="box"><div id="shopHead"><h2 id="shopTitle"></h2><span id="shopG"></span><button id="shopX" type="button" tabindex="-1">닫기</button></div>'+
 '<div id="shopMid"><div id="shopSide"></div><div id="shopStageWrap"><div id="shopStage"></div><div id="shopMsg" hidden></div></div><div id="shopSide2"></div></div>'+
 '<div id="shopInfo" hidden></div><div id="shopChips" role="tablist"></div><div id="shopStrip"></div>'+
 '<div id="shopFoot"><span id="shopNote"></span><span id="shopKeys">←→ 옷 고르기 · Z 입기/벗기 · ↑↓ 종류 · Esc 닫기</span></div></div>';
G.stage.appendChild(ov);
function $(id){return document.getElementById(id)}
var stageEl=$("shopStage"),wrapEl=$("shopStageWrap"),stripEl=$("shopStrip"),chipsEl=$("shopChips"),infoEl=$("shopInfo"),msgEl=$("shopMsg");
$("shopX").addEventListener("click",close);
ov.addEventListener("click",function(e){if(e.target===ov)close()});
var view="",gender="male",closet=null,closetLoading=null,tab="all",sel=0;
function isOpen(){return!ov.hidden}
function open(){if(ov.hidden){ov.hidden=false;G.onOpen()}}
function close(){if(ov.hidden)return;ov.hidden=true;stageEl.textContent="";G.onClose();G.sfx.cancel()}
function msg(t){msgEl.hidden=!t;msgEl.textContent=t||""}
function genderBtns(fn){var s=$("shopG");s.textContent="";["male","female"].forEach(function(g){var b=btn(GKO[g],function(){if(gender!==g){gender=g;G.sfx.move();fn()}});b.setAttribute("aria-pressed",String(gender===g));s.appendChild(b)})}

/* Close-up of one mannequin: the big picture, what it is wearing, today's card. */
function look(g){
  gender=g||gender;view="look";open();G.sfx.talk();drawLook();
}
function drawLook(){
  genderBtns(drawLook);
  var o=today&&today[gender];
  $("shopTitle").textContent="오늘의 OOTD · "+GKO[gender]+(today?" · "+md(today.date):"");
  stageEl.textContent="";chipsEl.hidden=true;stripEl.hidden=true;infoEl.hidden=false;infoEl.textContent="";msg("");
  var side=$("shopSide"),side2=$("shopSide2");side.textContent="";side2.textContent="";
  if(!o){msg(canRead()?"오늘 코디를 불러오는 중이에요…":"토큰을 연결하면 보여요.");loadToday().then(function(){if(view==="look"&&isOpen()&&today&&today[gender])drawLook()});return}
  var u=bigUrl[gender];
  if(u){var i=el("img","look");i.src=u;i.alt=GKO[gender]+" 마네킹";stageEl.appendChild(i)}
  else{msg("마네킹을 불러오는 중…");CHAT.fileUrl(o.img).then(function(x){bigUrl[gender]=x;if(view==="look"&&isOpen())drawLook()},function(){msg("그림을 불러오지 못했어요.")})}
  if(wx(o.weather))infoEl.appendChild(el("p","k",wx(o.weather)));
  (o.items||[]).forEach(function(it){var p=el("p");p.appendChild(el("span","k",it.kind+" · "));p.appendChild(document.createTextNode((it.brand?it.brand+" ":"")+it.name));infoEl.appendChild(p)});
  side.appendChild(btn("오늘 카드",function(){if(!o.card)return;CHAT.fileUrl(o.card).then(function(x){G.openMon(x,"오늘 카드 "+md(today.date)+" "+GKO[gender],"img","")},function(){G.banner("카드를 불러오지 못했어요.")})}));
  side2.appendChild(btn("입어 보기",function(){fit(gender,(o.items||[]).map(function(x){return x.id}))}));
  $("shopNote").textContent="매일 아침 새 코디로 갈아입어요.";
}

/* ---------- fitting room (the wardrobe) ---------- */
var TABS=[["all","전체"],["outer","아우터"],["jacket","자켓"],["top","상의"],["tee","티셔츠"],["bottom","바지"],["shoes","신발"],["socks","양말"],["bag","가방"],["watch","시계"],["glasses","안경"]];
var UPPER=["tee","top","jacket","outer"];
var Z={socks:1,shoes:2,bottom:3,tee:4,top:5,jacket:6,outer:7,watch:7.5,bag:8,glasses:9};
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function ch(){return closet&&closet.chars.filter(function(c){return c.gender===gender})[0]}
function state(){var s=store("plnt-shop-fit-"+gender)||{};if(!s.worn)s.worn={};if(!s.hair)s.hair=1;return s}
function save(s){store("plnt-shop-fit-"+gender,s)}
function loadCloset(){
  if(closet)return Promise.resolve(closet);
  if(closetLoading)return closetLoading;
  closetLoading=json("files/ootd/shop/closet.json").then(function(d){closet=d;closetLoading=null;return d},function(e){closetLoading=null;throw e});
  return closetLoading;
}
function fit(g,ids){
  if(g)gender=g;view="fit";open();G.sfx.talk();
  if(!canRead()){drawFitShell();msg("메뉴 → 연결하기로 토큰을 넣으면 옷장이 열려요.");return}
  if(!closet){drawFitShell();msg("옷장을 여는 중… (처음 한 번은 몇 초 걸려요)")}
  loadCloset().then(function(){
    if(ids){var s=state();s.worn={};var c=ch();ids.forEach(function(id){var it=c&&c.items.filter(function(x){return x.id===id})[0];if(it)s.worn[it.slot]=id});save(s)}
    if(view==="fit"&&isOpen())drawFit();
  },function(){if(view==="fit"&&isOpen())msg("옷장을 불러오지 못했어요. 연결을 확인해 주세요.")});
}
function drawFitShell(){genderBtns(function(){fit(null)});$("shopTitle").textContent="피팅룸 · "+GKO[gender]+" 옷장";stageEl.textContent="";infoEl.hidden=true;chipsEl.hidden=false;stripEl.hidden=false;chipsEl.textContent="";stripEl.textContent="";$("shopSide").textContent="";$("shopSide2").textContent=""}
function items(){var c=ch();if(!c)return[];return c.items.filter(function(i){return tab==="all"||i.slot===tab}).sort(function(a,b){return slotIx(a.slot)-slotIx(b.slot)})}
function slotIx(s){for(var i=1;i<TABS.length;i++)if(TABS[i][0]===s)return i;return 99}
function drawFit(){
  drawFitShell();msg("");
  var c=ch(),s=state();if(!c){msg("이 옷장은 비어 있어요.");return}
  var side=$("shopSide"),side2=$("shopSide2");
  side.appendChild(btn("오늘 코디",function(){var o=today&&today[gender];if(!o){G.banner("오늘 코디가 아직 없어요.");return}fit(gender,(o.items||[]).map(function(x){return x.id}));G.sfx.clear()}));
  side.appendChild(btn("랜덤 코디",function(){random();G.sfx.move()}));
  side.appendChild(btn("헤어 "+s.hair+"/"+c.hair.length,function(){var t=state();t.hair=t.hair%c.hair.length+1;save(t);drawFit();G.sfx.move()}));
  side2.appendChild(btn("전부 벗기",function(){var t=state();t.worn={};save(t);drawStage();drawStrip();G.sfx.cancel()}));
  side2.appendChild(btn("마네킹",function(){look(gender)}));
  var have={};c.items.forEach(function(i){have[i.slot]=1});
  TABS.forEach(function(t){if(t[0]!=="all"&&!have[t[0]])return;var b=btn(t[1],function(){tab=t[0];sel=0;drawFit();stripEl.scrollLeft=0;G.sfx.move()});b.setAttribute("role","tab");b.setAttribute("aria-selected",String(tab===t[0]));chipsEl.appendChild(b)});
  if(tab!=="all"&&!have[tab])tab="all";
  $("shopNote").textContent="끌어다 놓으면 입혀지고, 밖으로 끌어내면 벗겨져요.";
  drawStage();drawStrip();
}
function drawStrip(){
  stripEl.textContent="";var s=state(),L=items();if(sel>=L.length)sel=Math.max(0,L.length-1);
  L.forEach(function(it,n){var b=el("button",(s.worn[it.slot]===it.id?"on":"")+(n===sel&&kbUsed?" kb":""));b.type="button";b.tabIndex=-1;b.dataset.id=it.id;
    var im=el("img");im.src=it.thumb;im.alt="";im.draggable=false;b.appendChild(im);b.appendChild(el("span",null,it.brand||it.name));b.title=(it.brand?it.brand+" ":"")+it.name;stripEl.appendChild(b)});
}
function find(id){var c=ch();return c&&c.items.filter(function(x){return x.id===id})[0]}
function wear(it,on){var s=state();if(on===undefined)on=s.worn[it.slot]!==it.id;if(on){s.worn[it.slot]=it.id;popSlot=it.slot}else if(s.worn[it.slot]===it.id)delete s.worn[it.slot];save(s);drawStage();drawStrip();G.sfx[on?"talk":"cancel"]()}
function random(){
  var c=ch(),s=state(),by={};c.items.forEach(function(i){(by[i.slot]=by[i.slot]||[]).push(i)});
  function one(sl){var a=by[sl];return a&&a.length?a[Math.floor(Math.random()*a.length)].id:null}
  s.worn={};["bottom","shoes"].forEach(function(sl){var x=one(sl);if(x)s.worn[sl]=x});
  var x=one("tee")||one("top");if(x)s.worn[find(x).slot]=x;
  if(Math.random()<.6){x=one("top");if(x)s.worn.top=x}
  if(Math.random()<.7){x=one(Math.random()<.5?"jacket":"outer");if(x)s.worn[find(x).slot]=x}
  if(Math.random()<.5){x=one("bag");if(x)s.worn.bag=x}
  save(s);drawStage();drawStrip();
}
var popSlot=null;
/* Same layering as the wardrobe page: socks → shoes → trousers → tee → top → jacket → outer → bag → glasses.
   A layer worn on top masks the ones below with its cover shape, so nothing pokes out at the armpits or the hem.
   With long sleeves on top, the watch hides under the sleeve. */
function drawStage(){
  var c=ch(),s=state();stageEl.textContent="";if(!c)return;
  function add(src,b,z,cls,slot,mask){var i=el("img",cls||"");i.src=src;i.alt="";i.draggable=false;
    i.style.left=b[0]*100+"%";i.style.top=b[1]*100+"%";i.style.width=b[2]*100+"%";i.style.height=b[3]*100+"%";i.style.zIndex=String(z);
    if(slot)i.dataset.slot=slot;if(mask){i.style.webkitMaskImage=i.style.maskImage=mask.img;i.style.webkitMaskSize=i.style.maskSize=mask.size;i.style.webkitMaskPosition=i.style.maskPosition=mask.pos;i.style.webkitMaskRepeat=i.style.maskRepeat="no-repeat";i.style.maskComposite="intersect";i.style.webkitMaskComposite="source-in"}
    stageEl.appendChild(i);return i}
  var W=s.worn,full=[0,0,1,1];
  add(c.body,full,0);
  var h=c.hair[(s.hair||1)-1]||c.hair[0];if(h&&h[1])add(h[1],full,5);
  function it(k){return W[k]&&find(W[k])}
  var longOn=UPPER.some(function(k){var i=it(k);return i&&i.ls});
  Object.keys(Z).forEach(function(k){
    var i=it(k);if(!i)return;if(k==="watch"&&longOn)return;
    i.fit.forEach(function(f,n){
      if(f.z){add(f.src,f.b,Math.round(f.z*10));return}
      var mask=null,ix=UPPER.indexOf(k);
      if(ix>=0){var cv=UPPER.slice(ix+1).map(it).filter(function(u){return u&&u.fit[0].cv}).map(function(u){return u.fit[0].cv});
        if(cv.length){var b=f.b,rep=function(v){return cv.map(function(){return v}).join(",")};
          mask={img:cv.map(function(u){return"url('"+u+"')"}).join(","),size:rep((100/b[2])+"% "+(100/b[3])+"%"),pos:rep((b[0]/(1-b[2])*100)+"% "+(b[1]/(1-b[3])*100)+"%")}}}
      var e=add(f.src,f.b,Z[k]*10+n,"lay"+(popSlot===k?" pop":""),k,mask);
    });
  });
  if(h&&h[0])add(h[0],full,85);
  popSlot=null;
}

/* ---------- dragging: from the strip onto the character, or a worn piece off the character ---------- */
var drag=null,kbUsed=false;
function overStage(x,y){var r=wrapEl.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
function ghost(src,w){var g=el("img","shGhost");g.src=src;g.style.width=w+"px";document.body.appendChild(g);return g}
function moveGhost(e){if(!drag||!drag.g)return;drag.g.style.left=e.clientX+"px";drag.g.style.top=e.clientY+"px";wrapEl.classList.toggle("drop",drag.kind==="add"&&overStage(e.clientX,e.clientY))}
stripEl.addEventListener("pointerdown",function(e){
  var b=e.target.closest("button");if(!b||view!=="fit")return;var it=find(b.dataset.id);if(!it)return;
  drag={kind:"add",it:it,x0:e.clientX,y0:e.clientY,id:e.pointerId,g:null,touch:e.pointerType!=="mouse",t0:Date.now()};
});
stageEl.addEventListener("pointerdown",function(e){
  var t=e.target;if(!t.classList||!t.classList.contains("lay")||view!=="fit")return;
  var it=find(state().worn[t.dataset.slot]);if(!it)return;e.preventDefault();
  drag={kind:"off",it:it,el:t,x0:e.clientX,y0:e.clientY,id:e.pointerId,g:null};try{stageEl.setPointerCapture(e.pointerId)}catch(x){}
});
window.addEventListener("pointermove",function(e){
  if(!drag||e.pointerId!==drag.id)return;
  var dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;
  if(!drag.g){
    if(Math.abs(dx)+Math.abs(dy)<7)return;
    /* in the strip a sideways swipe scrolls; lifting a piece needs an upward pull (or any pull with a mouse) */
    if(drag.kind==="add"&&drag.touch&&Math.abs(dx)>Math.abs(dy)){drag=null;return}
    var r=stageEl.getBoundingClientRect(),f=drag.it.fit[0],w=Math.max(60,Math.min(r.width*.95,f.b[2]*r.width));
    drag.g=ghost(f.src,w);if(drag.kind==="off")drag.el.style.visibility="hidden";
  }
  e.preventDefault();moveGhost(e);
},{passive:false});
function endDrag(e){
  if(!drag||(e&&e.pointerId!==drag.id))return;var d=drag;drag=null;wrapEl.classList.remove("drop");
  if(!d.g){if(d.kind==="add"&&e&&e.type==="pointerup"){wear(d.it);var L=items();for(var i=0;i<L.length;i++)if(L[i].id===d.it.id)sel=i}return}
  d.g.remove();
  var inside=e&&e.type==="pointerup"&&overStage(e.clientX,e.clientY);
  if(d.kind==="add"){if(inside)wear(d.it,true)}
  else{var r=stageEl.getBoundingClientRect(),far=!inside||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>r.width*.45;
    if(far)wear(d.it,false);else{d.el.style.visibility="";G.sfx.move()}}
}
window.addEventListener("pointerup",endDrag);window.addEventListener("pointercancel",endDrag);
stripEl.addEventListener("wheel",function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){stripEl.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});

/* ---------- keys (the game hands them over while the shop is open) ---------- */
function key(k){
  if(k==="Escape"||k==="x"||k==="X"||k==="Backspace"){close();return}
  if(view==="look"){
    if(k==="ArrowLeft"||k==="ArrowRight"){gender=gender==="male"?"female":"male";G.sfx.move();drawLook()}
    else if(k==="Enter"||k===" "||k==="z"||k==="Z"){var o=today&&today[gender];if(o)fit(gender,(o.items||[]).map(function(x){return x.id}))}
    return;
  }
  if(view!=="fit"||!closet)return;
  var L=items();kbUsed=true;
  if(k==="ArrowLeft"||k==="ArrowRight"){if(L.length){sel=(sel+(k==="ArrowLeft"?L.length-1:1))%L.length;G.sfx.move();drawStrip();var b=stripEl.children[sel];if(b&&b.scrollIntoView)b.scrollIntoView({block:"nearest",inline:"nearest"})}}
  else if(k==="ArrowUp"||k==="ArrowDown"){var vis=TABS.filter(function(t){return t[0]==="all"||ch().items.some(function(i){return i.slot===t[0]})}),ix=0;vis.forEach(function(t,n){if(t[0]===tab)ix=n});tab=vis[(ix+(k==="ArrowUp"?vis.length-1:1))%vis.length][0];sel=0;G.sfx.move();drawFit()}
  else if(k==="Enter"||k===" "||k==="z"||k==="Z"){if(L[sel])wear(L[sel])}
  else if(k==="Tab"||k==="g"||k==="G"){gender=gender==="male"?"female":"male";fit(null)}
}

return{
  load:loadToday,
  today:function(){return today},
  sprite:function(g){return sprites[g]||null},
  racks:function(g){return today&&today.racks&&today.racks[g]||[]},
  look:look,fit:fit,isOpen:isOpen,close:close,key:key,
  window:function(on){winOn=!!on;if(on)loadToday(true).then(drawWin);drawWin()}
};
};
