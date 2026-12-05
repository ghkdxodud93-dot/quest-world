/* GitHub build: quests.json in this repository is the shared state. Checks made here are queued in this browser and written to the repository when a connection and a token are available. */
window.PLNT_OFFLINE=true;
(function(){
  var REPO="ghkdxodud93-dot/quest-world",API="https://api.github.com/repos/"+REPO,FILE=API+"/contents/quests.json",KEY="plnt-quest-gh1",TKEY="plnt-quest-gh-token";
  var SEED=__SEED__,st=null,subs=[],busy=false,token="";
  try{token=localStorage.getItem(TKEY)||""}catch(e){}
  try{var raw=JSON.parse(localStorage.getItem(KEY)||"null");if(raw&&raw.q&&raw.v)st=raw}catch(e){}
  if(!st)st={v:SEED.v,q:SEED.q,queue:[]};
  if(!st.queue)st.queue=[];
  if(st.v<SEED.v&&!st.queue.length){st.v=SEED.v;st.q=SEED.q}
  function clone(o){return JSON.parse(JSON.stringify(o))}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
  function emit(){var snap={metadata:{fromCache:false},docs:Object.keys(st.q).map(function(id){var v=st.q[id];return{id:id,exists:true,data:function(){return v}}})};subs.forEach(function(cb){cb(snap)})}
  function say(t){if(window.PLNT_BANNER)window.PLNT_BANNER(t)}
  function applyQueue(q,queue){
    var out=clone(q);
    queue.forEach(function(ev){
      var d=out[ev.id];if(!d)return;
      if(ev.type==="thread_done"){
        /* the player ticked off one thread's item: its mark is cleared and the project is told */
        (d.threads||[]).forEach(function(t){if(t&&t.name===ev.thread&&t.status==="waiting")t.status="idle"});
        var tg=(d.gameEvents||[]).filter(function(g){return g.at!==ev.at}).slice(-9);tg.push({at:ev.at,type:"thread_done",thread:ev.thread});d.gameEvents=tg;return;
      }
      if(!d.chapters||d.chapters.length!==ev.n)return;
      d.current=ev.type==="done"?Math.max(d.current||0,ev.to):ev.to;d.checkedAt=ev.at;
      var ge=(d.gameEvents||[]).filter(function(g){return g.at!==ev.at}).slice(-9);ge.push({at:ev.at,type:ev.type,chapter:ev.chapter,title:ev.title});d.gameEvents=ge;
    });
    return out;
  }
  function b64e(s){return btoa(unescape(encodeURIComponent(s)))}
  function b64d(s){return decodeURIComponent(escape(atob(s.replace(/\s/g,""))))}
  function hdr(t){var h={"Accept":"application/vnd.github+json"};if(t)h.Authorization="Bearer "+t;return h}
  function readServer(){
    if(token)return fetch(FILE+"?ref=main&t="+Date.now(),{headers:hdr(token),cache:"no-store"}).then(function(r){if(r.status===401||r.status===403)throw{auth:true};if(!r.ok)throw{};return r.json()}).then(function(j){return{data:JSON.parse(b64d(j.content)),sha:j.sha}});
    return fetch("quests.json?t="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw{};return r.json()}).then(function(d){return{data:d,sha:null}});
  }
  function sync(announce,tries){
    if(busy)return Promise.resolve();
    if(navigator.onLine===false){if(announce)say("인터넷이 없어요. 연결되면 전달해요. (대기 "+st.queue.length+"건)");return Promise.resolve()}
    busy=true;
    return readServer().then(function(srv){
      var d=srv.data;if(!d||!d.q||!d.v)throw{};
      var sent=st.queue.slice();
      if(!sent.length){st.v=d.v;st.q=d.q;save();emit();return}
      var merged=applyQueue(d.q,sent);
      if(!token){st.q=merged;save();emit();if(announce)say("GitHub 연결이 필요해요. 메뉴의 GitHub 연결에서 한 번만 연결해 주세요. (대기 "+sent.length+"건)");return}
      var body={v:new Date().toISOString(),q:merged};
      return fetch(FILE,{method:"PUT",headers:hdr(token),body:JSON.stringify({message:"Game check: "+sent.map(function(e){return e.type==="thread_done"?e.id+" thread done":e.id+" ch"+e.chapter+" "+e.type}).join(", "),content:b64e(JSON.stringify(body,null,1)+"\n"),sha:srv.sha,branch:"main"})}).then(function(r){
        if(r.status===401||r.status===403)throw{auth:true};
        if(r.status===409||r.status===422)throw{conflict:true};
        if(!r.ok)throw{};
        st.queue=st.queue.filter(function(e){return sent.indexOf(e)<0});
        st.v=body.v;st.q=applyQueue(merged,st.queue);save();emit();say("코디네이터에게 전달했어요.");
      });
    }).then(function(){busy=false},function(e){
      busy=false;
      if(e&&e.auth)say("GitHub 연결이 끊겼어요. 메뉴에서 다시 연결해 주세요. (대기 "+st.queue.length+"건)");
      else if(e&&e.conflict&&(tries||0)<2)return new Promise(function(res){setTimeout(res,1200)}).then(function(){return sync(announce,(tries||0)+1)});
      else if(announce)say("지금은 전달하지 못했어요. 연결되면 다시 보내요. (대기 "+st.queue.length+"건)");
    });
  }
  window.PLNT_THREAD_DONE=function(id,name){
    if(!st.q[id])return;
    var ev={at:new Date().toISOString(),id:id,type:"thread_done",thread:String(name)};
    st.queue.push(ev);st.q=applyQueue(st.q,[ev]);save();setTimeout(emit,0);setTimeout(function(){sync(true)},50);
  };
  var db={
    doc:function(path){var p=path.split("/"),isQ=p[0]==="quests",id=p[1];return{
      get:function(){var v=isQ?st.q[id]:null;return Promise.resolve({id:id,exists:!!v,data:function(){return v||undefined}})},
      update:function(d){
        var cur=isQ&&st.q[id];if(!cur)return Promise.reject({code:"invalid_argument"});
        if("current" in d&&d.current!==cur.current){
          var up=d.current>cur.current,ci=up?cur.current:d.current;
          st.queue.push({at:d.checkedAt||new Date().toISOString(),id:id,type:up?"done":"undo",to:d.current,n:cur.chapters.length,chapter:ci+1,title:(cur.chapters[ci]||{}).title||""});
        }
        var n={},k;for(k in cur)n[k]=cur[k];for(k in d)n[k]=d[k];st.q[id]=n;save();setTimeout(emit,0);setTimeout(function(){sync(true)},50);
        return Promise.resolve();
      },
      set:function(){return Promise.resolve()}}},
    collection:function(){return{onSnapshot:function(cb){subs.push(cb);setTimeout(emit,0);return function(){}}}}
  };
  window.PLNT_SYNC_STATE=function(){return{token:!!token,pending:st.queue.length}};
  window.PLNT_SET_TOKEN=function(t){
    return fetch(API,{headers:hdr(t),cache:"no-store"}).then(function(r){
      if(r.status===401||r.status===403||r.status===404)return{ok:false,why:"bad"};
      if(!r.ok)return{ok:false,why:"net"};
      return r.json().then(function(j){
        if(!j.permissions||!j.permissions.push)return{ok:false,why:"perm"};
        token=t;try{localStorage.setItem(TKEY,t)}catch(e){}
        sync(false);csync(false);return{ok:true};
      });
    },function(){return{ok:false,why:"net"}});
  };
  /* ---- Talking to projects. What is said travels through a private repository: this game writes inbox/<key>.json, projects write outbox/<key>.json. ---- */
  var DAPI="https://api.github.com/repos/ghkdxodud93-dot/quest-world-data",CKEY="plnt-quest-chat1",ch=null,csubs=[],cbusy=false,cAccess="unknown",cTimer=null;
  try{ch=JSON.parse(localStorage.getItem(CKEY)||"null")}catch(e){}
  if(!ch||typeof ch!=="object")ch={};
  ch.out=Array.isArray(ch.out)?ch.out:[];ch.ai=ch.ai||{};ch.brief=ch.brief||{};ch.media=ch.media||{};ch.aiOut=Array.isArray(ch.aiOut)?ch.aiOut:[];ch.inbox=ch.inbox||{};ch.outbox=ch.outbox||{};ch.sha=ch.sha||{};ch.read=ch.read||{};
  var fileCache={},sentImages={};
  function csave(){try{localStorage.setItem(CKEY,JSON.stringify(ch))}catch(e){}}
  function cemit(){csubs.forEach(function(cb){try{cb()}catch(e){}})}
  function wait(ms){return new Promise(function(res){setTimeout(res,ms)})}
  function gh(url,opt){opt=opt||{};opt.headers=hdr(token);opt.cache="no-store";return fetch(url,opt)}
  function getFile(path){
    return gh(DAPI+"/contents/"+path+"?ref=main&t="+Date.now()).then(function(r){if(r.status===404)return null;if(r.status===401||r.status===403)throw{auth:true};if(!r.ok)throw{};return r.json()}).then(function(j){
      if(!j)return null;var d=null;try{d=JSON.parse(b64d(j.content))}catch(e){}return{data:d,sha:j.sha};
    });
  }
  function pushKey(key,msgs,tries,dir){
    dir=dir||"inbox";
    return getFile(dir+"/"+key+".json").then(function(f){
      var d=f&&f.data&&Array.isArray(f.data.m)?f.data:{m:[]},have={};
      d.m.forEach(function(m){have[m.id]=1});
      msgs.forEach(function(m){if(!have[m.id])d.m.push(dir==="npc"?{id:m.id,at:m.at,to:m.to,text:m.text}:{id:m.id,at:m.at,to:m.to,text:m.text,files:m.files||[]})});
      d.m=d.m.slice(-60);d.v=new Date().toISOString();
      var body={message:(dir==="npc"?"Game character reply: ":"Game message: ")+key,content:b64e(JSON.stringify(d,null,1)+"\n"),branch:"main"};if(f)body.sha=f.sha;
      return gh(DAPI+"/contents/"+dir+"/"+key+".json",{method:"PUT",body:JSON.stringify(body)}).then(function(r){
        if(r.status===409||r.status===422){if((tries||0)<2)return wait(1200).then(function(){return pushKey(key,msgs,(tries||0)+1,dir)});throw{}}
        if(r.status===401||r.status===403||r.status===404)throw{auth:true};
        if(!r.ok)throw{};
        return r.json().then(function(j){if(dir==="npc"){ch.aiOut=ch.aiOut.filter(function(m){return msgs.indexOf(m)<0})}else{ch.inbox[key]=d;if(j&&j.content&&j.content.sha)ch.sha["inbox/"+key+".json"]=j.content.sha;ch.out=ch.out.filter(function(m){return msgs.indexOf(m)<0})}csave()});
      });
    });
  }
  function lastAt(list,pick){var t="";(list||[]).forEach(function(m){var a=String(m.at||"");if((!pick||pick(m))&&a>t)t=a});return t}
  function waiting(){
    var since=new Date(Date.now()-20*60000).toISOString(),w=ch.out.length>0;
    Object.keys(ch.inbox).forEach(function(k){var mine=lastAt((ch.inbox[k]||{}).m),theirs=lastAt((ch.outbox[k]||{}).m);if(mine>since&&mine>theirs)w=true});
    return w;
  }
  function plan(){clearTimeout(cTimer);cTimer=setTimeout(function(){if(document.hidden)plan();else csync(false)},waiting()?5000:60000)}
  function csync(announce){
    if(cbusy)return Promise.resolve();
    if(!token){cAccess="none";cemit();return Promise.resolve()}
    if(navigator.onLine===false){if(announce)say("인터넷이 없어요. 연결되면 보내요. (대기 "+ch.out.length+"건)");plan();return Promise.resolve()}
    cbusy=true;
    var byKey={},p=Promise.resolve(),sent=false;
    ch.out.forEach(function(m){(byKey[m.key]=byKey[m.key]||[]).push(m)});
    Object.keys(byKey).forEach(function(k){p=p.then(function(){return pushKey(k,byKey[k])}).then(function(){sent=true})});
    /* What the characters answered on the spot is filed too, so the project knows what was said in its name. */
    var byAi={};ch.aiOut.forEach(function(m){(byAi[m.key]=byAi[m.key]||[]).push(m)});
    Object.keys(byAi).forEach(function(k){p=p.then(function(){return pushKey(k,byAi[k],0,"npc")})});
    return p.then(function(){
      return gh(DAPI+"/git/trees/main?recursive=1&t="+Date.now()).then(function(r){if(r.status===404||r.status===401||r.status===403)throw{auth:true};if(!r.ok)throw{};return r.json()});
    }).then(function(j){
      cAccess="ok";var jobs=[];
      (j.tree||[]).forEach(function(e){
        var bm=/^brief\/([a-z0-9][a-z0-9-]{0,40})\.md$/.exec(e.path||"");
        if(bm&&e.type==="blob"&&ch.sha[e.path]!==e.sha){
          jobs.push(gh(DAPI+"/git/blobs/"+e.sha).then(function(r){if(!r.ok)throw{};return r.json()}).then(function(b){ch.brief[bm[1]]=b64d(b.content).slice(0,12000);ch.sha[e.path]=e.sha}));
          return;
        }
        var m=/^(inbox|outbox|media)\/([a-z0-9][a-z0-9-]{0,40})\.json$/.exec(e.path||"");
        if(!m||e.type!=="blob"||ch.sha[e.path]===e.sha)return;
        jobs.push(gh(DAPI+"/git/blobs/"+e.sha).then(function(r){if(!r.ok)throw{};return r.json()}).then(function(b){
          var d=null;try{d=JSON.parse(b64d(b.content))}catch(x){}
          if(d&&Array.isArray(d.m)){ch[m[1]][m[2]]=d;ch.sha[e.path]=e.sha}
        }));
      });
      return Promise.all(jobs);
    }).then(function(){cbusy=false;csave();cemit();if(sent)say("프로젝트에 보냈어요.");plan()},function(e){
      cbusy=false;if(e&&e.auth)cAccess="none";csave();cemit();
      if(announce)say(e&&e.auth?"대화 저장소에 연결되지 않았어요. 토큰에 quest-world-data 저장소를 추가해 주세요.":"지금은 보내지 못했어요. 연결되면 다시 보내요. (대기 "+ch.out.length+"건)");
      plan();
    });
  }
  window.PLNT_CHAT={
    access:function(){return token?cAccess:"none"},
    pending:function(){return ch.out.length},
    /* Everything said for one project, oldest first. who = the thread name, or "" for the coordinator. */
    all:function(key){
      var a=[],seen=String((ch.outbox[key]||{}).seenAt||"");
      ((ch.inbox[key]||{}).m||[]).forEach(function(m){a.push({me:true,at:String(m.at||""),who:String(m.to||""),text:String(m.text||""),files:Array.isArray(m.files)?m.files:[],state:String(m.at||"")<=seen?"seen":"sent"})});
      ch.out.forEach(function(m){if(m.key===key)a.push({me:true,at:m.at,who:m.to||"",text:m.text,files:m.files||[],state:"queued"})});
      ((ch.outbox[key]||{}).m||[]).forEach(function(m){if(m&&typeof m==="object")a.push({me:false,at:String(m.at||""),who:m.from==="coordinator"?"":String(m.from||""),text:String(m.text||"").slice(0,2000),links:m.links,files:Array.isArray(m.files)?m.files:[]})});
      (ch.ai[key]||[]).forEach(function(m){a.push({me:false,ai:true,at:m.at,who:m.who||"",text:m.text})});
      a.sort(function(x,y){return x.at<y.at?-1:x.at>y.at?1:0});
      return a;
    },
    brief:function(key){return String(ch.brief[key]||"")},
    /* Results a project has put up to be shown inside the game: [{path,label,at}] */
    media:function(key){return(((ch.media[key]||{}).m)||[]).filter(function(x){return x&&/^files\/[^\s?#]+$/.test(String(x.path||""))&&String(x.path).indexOf("..")<0}).slice(-12).map(function(x){return{path:String(x.path),label:String(x.label||"").slice(0,60),at:String(x.at||"")}})},
    /* Fetches one file from the private store and hands back a local address the page can show. */
    fileUrl:function(path,fresh){
      if(fileCache[path]&&!fresh)return fileCache[path];
      var h=hdr(token);h.Accept="application/vnd.github.raw";
      return fileCache[path]=fetch(DAPI+"/contents/"+path.split("/").map(encodeURIComponent).join("/")+"?ref=main"+(fresh?"&t="+Date.now():""),fresh?{headers:h,cache:"no-store"}:{headers:h}).then(function(r){if(!r.ok)throw{};return r.blob()}).then(function(b){return URL.createObjectURL(b)}).catch(function(e){delete fileCache[path];throw e});
    },
    readAt:function(key,who){return String(ch.read[key+"|"+(who||"")]||"")},
    markRead:function(key,who,at){var k=key+"|"+(who||"");if(at&&at>(ch.read[k]||"")){ch.read[k]=at;csave();cemit()}},
    send:function(key,who,text,files){
      var now=new Date().toISOString();
      ch.out.push({id:now.replace(/\D/g,"")+"-"+Math.random().toString(36).slice(2,6),key:key,at:now,to:who||"",text:String(text).slice(0,2000),files:files||[]});
      csave();cemit();return csync(true);
    },
    upload:function(key,file){
      if(!token||cAccess!=="ok")return Promise.reject({auth:true});
      if(file.size>20*1024*1024)return Promise.reject({big:true});
      return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){res(String(fr.result).split(",")[1]||"")};fr.onerror=function(){rej({})};fr.readAsDataURL(file)}).then(function(b64){
        var safe=String(file.name||"file").replace(/[^A-Za-z0-9._\-가-힣]+/g,"_").slice(-60),path="files/"+key+"/"+new Date().toISOString().replace(/\D/g,"").slice(0,14)+"-"+safe;
        return gh(DAPI+"/contents/"+encodeURI(path),{method:"PUT",body:JSON.stringify({message:"Game file: "+key,content:b64,branch:"main"})}).then(function(r){if(r.status===401||r.status===403||r.status===404)throw{auth:true};if(!r.ok)throw{};
          /* A picture just sent is kept in memory so the character can look at it when answering, and shown without downloading it again. */
          if(/^image\/(png|jpeg|gif|webp)$/.test(file.type||"")&&b64.length<6500000)sentImages[path]={type:file.type,data:b64};
          try{fileCache[path]=Promise.resolve(URL.createObjectURL(file))}catch(e){}
          return{name:String(file.name||safe).slice(0,80),path:path}});
      });
    },
    sentImage:function(path){return sentImages[path]||null},
    onChange:function(cb){csubs.push(cb)},
    sync:function(){return csync(false)}
  };
  /* ---- Instant answers: the game talks to Claude directly with the player's own API key, kept only on this device. ---- */
  var AKEY="plnt-quest-ai-key",aiKey="";
  try{aiKey=localStorage.getItem(AKEY)||""}catch(e){}
  window.PLNT_AI={
    has:function(){return!!aiKey},
    set:function(k){aiKey=String(k||"").trim();try{if(aiKey)localStorage.setItem(AKEY,aiKey);else localStorage.removeItem(AKEY)}catch(e){}},
    /* Streams one reply. onText gets the text so far. The finished reply is kept with this device's conversation. */
    ask:function(key,who,system,msgs,onText){
      return fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"x-api-key":aiKey,"anthropic-version":"2023-06-01","content-type":"application/json","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-haiku-5-5",max_tokens:500,stream:true,system:system,messages:msgs})}).then(function(r){
        if(r.status===401||r.status===403)throw{auth:true};
        if(r.status===429||r.status===529)throw{busy:true};
        if(!r.ok||!r.body)throw{};
        var rd=r.body.getReader(),dec=new TextDecoder(),buf="",text="";
        function pump(){return rd.read().then(function(x){
          if(x.done)return;
          buf+=dec.decode(x.value,{stream:true});
          var lines=buf.split("\n");buf=lines.pop();
          lines.forEach(function(l){
            if(l.indexOf("data:")!==0)return;
            try{var j=JSON.parse(l.slice(5));if(j.type==="content_block_delta"&&j.delta&&typeof j.delta.text==="string"){text+=j.delta.text;if(onText)onText(text)}}catch(e){}
          });
          return pump();
        })}
        return pump().then(function(){
          text=text.trim();if(!text)throw{};
          var now=new Date().toISOString(),list=ch.ai[key]=ch.ai[key]||[];list.push({at:now,who:who||"",text:text});ch.ai[key]=list.slice(-40);
          ch.aiOut.push({id:now.replace(/\D/g,"")+"-npc",key:key,at:now,to:who||"",text:text});
          csave();cemit();csync(false);return text;
        });
      });
    }
  };
  window.claude={use:function(n){return Promise.resolve(n==="db"?db:null)}};
  save();sync(false);csync(false);
  setInterval(function(){if(!document.hidden)sync(false)},60000);
  window.addEventListener("online",function(){sync(st.queue.length>0);csync(ch.out.length>0)});
  document.addEventListener("visibilitychange",function(){if(!document.hidden){sync(false);csync(false)}});
  if("serviceWorker" in navigator)window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
})();
