/* SolParc · valoracions i fitxes compartides amb Supabase (versió de GitHub).
   Es carrega ABANS del codi de l'app. Imita la interfície window.claude.use("db" | "user")
   que l'app ja sap usar, i per això no cal reescriure-la. Dins de Claude no fa res. */
(function(){
  "use strict";
  if(window.claude && typeof window.claude.use === "function") return;

  var CFG = {
    url: "https://zifzbgvlzfetoawgmsui.supabase.co",
    key: "sb_publishable_yUfnnsS0MqgFdZa37Y-VPw_BPOaEZ8l",   // pública: la protecció són les regles RLS
    turnstile: "0x4AAAAAAG9nBV7_Bnyxw4EW"   // «Site key» de Cloudflare Turnstile (pública). La «Secret key» va NOMÉS al tauler de Supabase.
  };
  var ME = "jo", PAGE = 1000, TIMEOUT = 12000;
  var K_SES = "solparc.sb.sessio", K_MEUS = "solparc.sb.meus";
  var COL_V = "id,park_id,ombra,neteja,jocs,text,updated_at";
  var COL_F = "id,park_id,name,lat,lon,ombra,terra,edats,feat,jocs,nota,created_at,updated_at";

  function get(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } }
  function put(k, v){ try{ if(v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function fail(msg, code){ var e = new Error(msg); e.msg = msg; e.code = code || "sb"; return e; }
  function ms(t){ var n = Date.parse(t); return isNaN(n) ? 0 : n; }

  // ---------- xarxa ----------
  async function http(path, opt){
    opt = opt || {};
    var ac = new AbortController(), t = setTimeout(function(){ ac.abort(); }, TIMEOUT), r, j = null;
    var h = {apikey: CFG.key};
    if(opt.token) h.Authorization = "Bearer " + opt.token;
    if(opt.body !== undefined) h["Content-Type"] = "application/json";
    if(opt.prefer) h.Prefer = opt.prefer;
    try{
      r = await fetch(CFG.url + path, {method: opt.method || "GET", headers: h, body: opt.body === undefined ? undefined : JSON.stringify(opt.body), signal: ac.signal, cache: "no-store"});
      j = await r.json().catch(function(){ return null; });
    }catch(e){ throw fail("Sense connexió amb les valoracions compartides. Torna-ho a provar d'ací a una estona.", "xarxa"); }
    finally{ clearTimeout(t); }
    if(r.ok) return j;
    var e = fail("No s'ha pogut guardar. Torna-ho a provar d'ací a una estona.", String(j && (j.code || j.error_code) || r.status));
    e.status = r.status; e.pg = j && j.code; e.auth = j && j.error_code;
    if(e.pg === "P0001") e.msg = "Has arribat al límit de hui. Torna-ho a provar demà.";
    else if(e.pg === "23514") e.msg = "Hi ha alguna dada que no s'admet. Recorda que no es poden posar enllaços i que el parc ha de ser a València o voltants.";
    else if(e.pg === "23505") e.msg = "Ja tens una entrada d'este parc que no es pot canviar.";
    else if(r.status === 429) e.msg = "Massa intents seguits. Espera una estona i torna-ho a provar.";
    throw e;
  }
  async function all(table, cols){
    var out = [], last = "";
    for(;;){
      var part = await http("/rest/v1/" + table + "?select=" + cols + "&order=id.asc&limit=" + PAGE + (last ? "&id=gt." + last : ""));
      out = out.concat(part);
      if(part.length < PAGE) return out;
      last = part[part.length - 1].id;
    }
  }

  // ---------- sessió anònima: només quan es guarda per primera vegada ----------
  function keep(s){
    var o = {a: s.access_token, r: s.refresh_token, e: Date.now() + (s.expires_in || 3600) * 1000};
    put(K_SES, o); return o;
  }
  async function refresh(){
    var s = get(K_SES);
    if(!s) return null;
    if(s.e - Date.now() > 60000) return s.a;
    try{ return keep(await http("/auth/v1/token?grant_type=refresh_token", {method: "POST", body: {refresh_token: s.r}})).a; }
    catch(e){
      var now = get(K_SES);                                   // potser una altra pestanya ja l'ha renovada
      if(now && now.r !== s.r && now.e > Date.now()) return now.a;
      if(e.status === 400 || e.status === 401 || e.status === 403){ put(K_SES, null); return null; }
      throw e;
    }
  }
  var pending = null;
  function token(create){
    if(!pending){
      var run = async function(){
        var t = await refresh();
        if(t || !create) return t;
        var cap = await askFirst();
        var body = {data: {}};
        if(cap) body.gotrue_meta_security = {captcha_token: cap};
        try{ return keep(await http("/auth/v1/signup", {method: "POST", body: body})).a; }
        catch(e){ if(e.auth === "captcha_failed") e.msg = "No s'ha pogut comprovar que no eres un robot. Torna-ho a provar."; throw e; }
      };
      var lock = navigator.locks && navigator.locks.request;
      pending = (lock ? navigator.locks.request("solparc-sessio", run) : run());
      var clear = function(){ pending = null; };
      pending.then(clear, clear);
    }
    return pending;
  }

  // ---------- avís de privacitat i CAPTCHA ----------
  var tsLoad = null;
  function loadTurnstile(){
    if(window.turnstile) return Promise.resolve();
    if(!tsLoad) tsLoad = new Promise(function(ok, ko){
      var s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true;
      s.onload = function(){ ok(); };
      s.onerror = function(){ tsLoad = null; s.remove(); ko(new Error("turnstile")); };
      document.head.appendChild(s);
    });
    return tsLoad;
  }
  function askFirst(){
    return new Promise(function(ok, ko){
      var d = document.createElement("dialog"), cap = "", wid = null, done = false;
      d.id = "sbAvis"; d.setAttribute("aria-labelledby", "sbAvisT");
      d.style.cssText = "max-width:min(92vw,400px);border:1px solid var(--line,#ccc);border-radius:18px;padding:20px;background:var(--surface,#fff);color:var(--ink,#222);font:inherit";
      d.innerHTML = '<h2 id="sbAvisT" style="margin:0 0 8px;font-size:1.2rem">Abans de publicar</h2>' +
        '<p style="margin:0 0 10px">El que guardes serà <b>públic</b> i es mostrarà sense nom. No hi poses noms, telèfons ni dades de xiquets.</p>' +
        '<p style="margin:0 0 12px"><a href="privacitat.html" target="_blank" rel="noopener" style="color:inherit">Llig l\'avís de privacitat</a></p>' +
        '<div data-cap style="min-height:0"></div><p data-err role="alert" style="margin:0 0 10px" hidden></p>' +
        '<div class="actions" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sun" data-ok>D\'acord, publica</button><button type="button" class="btn ghost" data-no>Cancel·la</button></div>';
      document.body.appendChild(d);
      var bOk = d.querySelector("[data-ok]"), err = d.querySelector("[data-err]");
      function end(good){
        if(done) return; done = true;
        try{ if(wid != null) window.turnstile.remove(wid); }catch(e){}
        var t = d.querySelector("#toast"); if(t) document.body.appendChild(t);   // l'app hi pot haver posat el seu avís
        if(d.open) d.close(); d.remove();
        if(good) ok(cap); else ko(fail("No s'ha publicat res.", "cancel"));
      }
      bOk.addEventListener("click", function(e){ e.stopPropagation(); end(true); });
      d.querySelector("[data-no]").addEventListener("click", function(e){ e.stopPropagation(); end(false); });
      d.addEventListener("close", function(){ end(false); });
      if(CFG.turnstile){
        var bad = function(){ cap = ""; bOk.disabled = true; err.hidden = false; err.textContent = "No s'ha pogut fer la comprovació contra robots. Comprova la connexió."; };
        bOk.disabled = true;
        loadTurnstile().then(function(){
          if(done) return;
          wid = window.turnstile.render(d.querySelector("[data-cap]"), {sitekey: CFG.turnstile, language: "ca",
            callback: function(t){ cap = t; bOk.disabled = false; err.hidden = true; },
            "expired-callback": function(){ cap = ""; bOk.disabled = true; }, "error-callback": function(){ bad(); return true; }});
        }).catch(bad);
      }
      d.showModal();
    });
  }

  // ---------- estat ----------
  // meus: {v:{park_id:id}, f:{park_id:id}} diu quines files són d'este dispositiu (user_id no es pot llegir).
  var meus = get(K_MEUS) || {}; meus.v = meus.v || {}; meus.f = meus.f || {};
  var rowsV = [], rowsF = [], subV = [], subF = [], shown = {}, loadedAt = 0, loading = null;
  // El que hi havia al dispositiu abans de Supabase continua ací, i no es publica fins que la família ho torna a guardar.
  function oldV(){ return get("solparc.local.reviews") || {}; }
  function oldF(){ var l = get("solparc.local.parks"); return Array.isArray(l) ? l.filter(function(p){ return p && typeof p.id === "string"; }) : []; }
  function dropOldV(pid){ var o = oldV(); if(o[pid]){ delete o[pid]; put("solparc.local.reviews", o); } }
  function dropOldF(pid){ put("solparc.local.parks", oldF().filter(function(p){ return p.id !== pid; })); }
  function own(kind, pid, id){ if(id) meus[kind][pid] = id; else delete meus[kind][pid]; put(K_MEUS, meus); }

  function item(r){
    var o = {updatedAt: ms(r.updated_at)};
    ["ombra", "neteja", "jocs"].forEach(function(k){ if(r[k] > 0) o[k] = r[k]; });
    if(r.text) o.text = r.text;
    return o;
  }
  function snapV(){
    var by = {}, mine = Object.assign({}, oldV());
    rowsV.forEach(function(r){
      if(meus.v[r.park_id] === r.id) mine[r.park_id] = item(r);
      else { var o = {}; o[r.park_id] = item(r); by["f-" + r.id] = o; }
    });
    shown = mine; by[ME] = mine;
    return {docs: Object.keys(by).map(function(id){ return {id: id, exists: true, data: function(){ return {items: by[id]}; }}; })};
  }
  function park(r){
    var feat = {}; (r.feat || []).forEach(function(k){ feat[k] = true; });
    var o = {name: r.name, lat: r.lat, lon: r.lon, ombra: r.ombra, terra: r.terra || "", edats: r.edats || [], feat: feat, nota: r.nota || "",
      createdBy: meus.f[r.park_id] === r.id ? ME : "f-" + r.id, createdAt: ms(r.created_at), updatedAt: ms(r.updated_at)};
    if(r.jocs && r.jocs.length) o.jocs = r.jocs;   // sense jocs marcats, l'app mostra els d'OpenStreetMap
    return o;
  }
  function snapF(){
    var best = {};
    oldF().forEach(function(p){ best[p.id] = Object.assign({}, p, {createdBy: ME}); });
    var top = {};                                   // una fitxa per parc: la més recent
    rowsF.forEach(function(r){ if(!top[r.park_id] || ms(r.updated_at) > ms(top[r.park_id].updated_at)) top[r.park_id] = r; });
    Object.keys(top).forEach(function(pid){ if(!best[pid]) best[pid] = park(top[pid]); });
    return {docs: Object.keys(best).map(function(id){ return {id: id, exists: true, data: function(){ return best[id]; }}; })};
  }
  function emit(){ var v = snapV(), f = snapF(); subF.forEach(function(c){ c(f); }); subV.forEach(function(c){ c(v); }); }
  function emitSoon(){ setTimeout(emit, 60); }      // després que l'app haja aplicat el seu propi canvi
  function load(){
    if(!loading){
      loading = Promise.all([all("valoracions", COL_V), all("fitxes", COL_F)]).then(function(x){
        rowsV = x[0]; rowsF = x[1]; loadedAt = Date.now();
      });
      var clear = function(){ loading = null; };
      loading.then(clear, clear);
    }
    return loading;
  }

  // ---------- escriure ----------
  async function save(table, kind, pid, row){
    var t = await token(true), path = "/rest/v1/" + table, rep = "return=representation", cols = table === "valoracions" ? COL_V : COL_F;
    var res = await http(path + "?park_id=eq." + encodeURIComponent(pid) + "&select=" + cols, {method: "PATCH", token: t, prefer: rep, body: row});
    if(!res || !res.length) res = await http(path + "?select=" + cols, {method: "POST", token: t, prefer: rep, body: Object.assign({park_id: pid}, row)});
    var r = res[0], f = function(x){ return x.id !== r.id; };
    if(kind === "v") rowsV = rowsV.filter(f).concat(r); else rowsF = rowsF.filter(f).concat(r);
    own(kind, pid, r.id);
  }
  async function erase(table, kind, pid){
    var id = meus[kind][pid];
    if(!id) return;
    var t = await token(false);
    if(!t) throw fail("Este dispositiu ha perdut la sessió i no pot esborrar-ho. Escriu al contacte de l'avís de privacitat.", "sessio");
    var res = await http("/rest/v1/" + table + "?id=eq." + id + "&select=id", {method: "DELETE", token: t, prefer: "return=representation"});
    if(!res || !res.length){
      var still = await http("/rest/v1/" + table + "?id=eq." + id + "&select=id");
      if(still && still.length) throw fail("Este dispositiu ja no pot esborrar-ho. Escriu al contacte de l'avís de privacitat.", "sessio");
    }
    var f = function(x){ return x.id !== id; };
    if(kind === "v") rowsV = rowsV.filter(f); else rowsF = rowsF.filter(f);
    own(kind, pid, null);
  }
  function rowV(i){ return {ombra: i.ombra || 0, neteja: i.neteja || 0, jocs: i.jocs || 0, text: (i.text || "").trim() || null}; }
  function rowF(b){
    var f = b.feat || {};
    return {name: b.name, lat: b.lat == null ? null : b.lat, lon: b.lon == null ? null : b.lon, ombra: b.ombra || "parcial", terra: b.terra || null,
      edats: b.edats || [], feat: Object.keys(f).filter(function(k){ return f[k]; }), jocs: Array.isArray(b.jocs) ? b.jocs : [], nota: (b.nota || "").trim() || null};
  }
  async function setReviews(items){
    var before = shown, ids = Object.keys(Object.assign({}, before, items));
    try{
      for(var n = 0; n < ids.length; n++){
        var pid = ids[n], a = before[pid], b = items[pid];
        if(b && (!a || JSON.stringify(rowV(a)) !== JSON.stringify(rowV(b)) || a.updatedAt !== b.updatedAt)) await save("valoracions", "v", pid, rowV(b));
        else if(!b && a) await erase("valoracions", "v", pid);
        else continue;
        dropOldV(pid);
      }
    } finally { emitSoon(); }
  }

  var db = {
    collection: function(name){
      var isP = name === "parks";
      return {
        onSnapshot: function(cb){ (isP ? subF : subV).push(cb); cb(isP ? snapF() : snapV()); },
        doc: function(id){
          return {
            set: async function(body){ await save("fitxes", "f", id, rowF(body)); dropOldF(id); emitSoon(); },
            delete: async function(){ await erase("fitxes", "f", id); dropOldF(id); emitSoon(); }
          };
        }
      };
    },
    doc: function(){ return {set: function(o){ return setReviews(o.items || {}); }}; }   // només reviews/jo
  };
  var user = {
    id: async function(){ return ME; }, isOwner: async function(){ return false; }, can: async function(){ return true; },
    profiles: async function(ids){ var o = {}; ids.forEach(function(i){ o[i] = {isMe: i === ME, name: "Una família"}; }); return o; }
  };

  // Si Supabase no respon en obrir, l'app rep null i continua en mode «Només en aquest dispositiu».
  window.claude = {use: async function(what){
    if(what === "user") return user;
    if(what !== "db") throw new Error("no disponible");
    try{ await load(); return db; }catch(e){ return null; }
  }};
  document.addEventListener("visibilitychange", function(){
    if(!document.hidden && loadedAt && Date.now() - loadedAt > 120000) load().then(emit, function(){});
  });
})();
