/* ---------- saving (site version): every change goes to the site; this device keeps a copy ---------- */
/* Spliced in by build-page.mjs in place of the prototype's save(). The newer copy wins on load. */
var API = location.pathname.replace(/\/+$/,"")+"/state";
var TKEY = KEY+":t", localT = 0, lastJ = null, ready = false, early = false, pending = false, inflight = false, timer = null, wait = 0;
try{ localT = +(localStorage.getItem(TKEY)||0) || 0; }catch(e){}
var saveEl = document.createElement("div"); saveEl.id="savestate"; saveEl.setAttribute("role","status"); saveEl.setAttribute("aria-live","polite"); document.body.appendChild(saveEl);
function showSave(k){
  if(k==="pending"){ if(saveEl.textContent) saveEl.className="pending"; return; }
  saveEl.textContent = k==="saved" ? "Saved" : k==="local" ? "Saved on this device; will sync" : "";
  saveEl.className = k||"";
}
function save(){
  var j; try{ j = JSON.stringify(S); }catch(e){ return; }
  if(j===lastJ) return;
  var first = lastJ===null; lastJ = j;
  try{ localStorage.setItem(KEY, j); }catch(e){}
  if(!ready){ if(!first) early = true; return; }
  localT = Date.now(); try{ localStorage.setItem(TKEY, String(localT)); }catch(e){}
  pending = true; showSave("pending"); schedule(1200);
}
function schedule(ms){ clearTimeout(timer); timer = setTimeout(flush, ms); }
function flush(leaving){
  if(!pending || inflight) return;
  inflight = true; pending = false;
  var body; try{ body = JSON.stringify({state:S, summary:summary(), clientT:localT}); }catch(e){ inflight=false; return; }
  fetch(API, {method:"PUT", headers:{"Content-Type":"application/json"}, body:body, cache:"no-store", keepalive: !!leaving && body.length < 60000})
    .then(function(r){ if(!r.ok) throw new Error("save "+r.status); return r.json(); })
    .then(function(){ inflight=false; wait=0; if(pending) schedule(800); else showSave("saved"); })
    .catch(function(){ inflight=false; pending=true; showSave("local"); wait = Math.min(wait? wait*2 : 4000, 60000); schedule(wait); });
}
function adopt(d){
  S = load(d.state);
  if(S.started && S.step!=="welcome"){ S.lastStep = S.step; S.step="welcome"; }
  localT = d.clientT; lastJ = JSON.stringify(S);
  try{ localStorage.setItem(KEY, lastJ); localStorage.setItem(TKEY, String(localT)); }catch(e){}
  if(sheetKind) closeSheet(true);
  render();
}
function pull(first){
  return fetch(API, {cache:"no-store", headers:{"Accept":"application/json"}})
    .then(function(r){ if(!r.ok) throw new Error("load "+r.status); return r.json(); })
    .then(function(d){
      var sT = (d && d.state && +d.clientT) || 0;
      if(first) ready = true;
      if(sT > localT && !early && !pending && !inflight){ adopt(d); showSave("saved"); return; }
      if(localT > sT || early){ if(early){ early=false; localT=Date.now(); try{ localStorage.setItem(TKEY, String(localT)); }catch(e){} } pending=true; schedule(300); return; }
      if(sT) showSave("saved");
    })
    .catch(function(){ if(first){ ready = true; if(localT || early){ if(early){ early=false; localT=Date.now(); } pending=true; showSave("local"); schedule(4000); } } });
}
function startSync(){
  pull(true);
  document.addEventListener("visibilitychange", function(){
    if(document.visibilityState==="hidden"){ if(pending){ clearTimeout(timer); flush(true); } }
    else if(ready && !pending && !inflight) pull(false);
  });
  window.addEventListener("online", function(){ if(pending){ wait=0; schedule(200); } });
}
