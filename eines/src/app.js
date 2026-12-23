(function(){
  "use strict";
  var RAD = Math.PI/180;
  var $ = function(s){ return document.querySelector(s); };
  var LS = {
    get: function(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } },
    set: function(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  };
  var EXAMPLE_LOC = {lat:39.4699, lon:-0.3763, example:true};

  var SHADE = {molta:{label:"Molta ombra", v:5}, parcial:{label:"Ombra parcial", v:3}, poca:{label:"Poca ombra", v:1}};
  var GROUND = {cautxu:"Terra de cautxú", sorra:"Terra de sorra", gespa:"Gespa artificial", grava:"Terra o grava", dur:"Paviment dur"};
  var JOCS = [
    {k:"tobogan", label:"Tobogan"}, {k:"engronsadora", label:"Engronsadora"}, {k:"balanci", label:"Balancí"}, {k:"molla", label:"Balancí de molla"},
    {k:"castell", label:"Castell de jocs"}, {k:"escalar", label:"Jocs d'escalar"}, {k:"caseta", label:"Caseta"}, {k:"sorral", label:"Sorral"},
    {k:"roda", label:"Roda giratòria"}, {k:"tirolina", label:"Tirolina"}, {k:"panell", label:"Panell de jocs"}, {k:"adaptat", label:"Jocs adaptats"}
  ];
  var JOC_BY = {}; JOCS.forEach(function(j){ JOC_BY[j.k] = j; });
  var AGES = [{k:"0-3", label:"0–3 anys"},{k:"3-6", label:"3–6 anys"},{k:"6-12", label:"6–12 anys"}];
  var ICON = {
    font:'<path d="M12 3c3 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.8 6-11z"/>',
    lavabos:'<circle cx="7" cy="5" r="1.6"/><circle cx="17" cy="5" r="1.6"/><path d="M5 9h4l-.5 5H8v7M5.5 14v7M15 9h4l1.5 6h-2V21M15 15h0M15.5 15l-1.5 0 1-6"/>',
    tancat:'<path d="M5 21V8l2-3 2 3v13M15 21V8l2-3 2 3v13M3 11h18M3 16h18"/>',
    bancs:'<path d="M3 10h18M4 14h16M6 14v5M18 14v5M5 10V7h14v3"/>',
    llum:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    ombra:'<circle cx="12" cy="9" r="6"/><path d="M12 15v6M8 21h8"/>',
    sol:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    lluna:'<path d="M20 14.2A8.2 8.2 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    rellotge:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    estrela:'<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.4v.4"/>',
    tobogan:'<path d="M5 20V6h4v14M5 10h4M5 14h4M9 7c5 1 6 9 11 12"/>',
    engronsadora:'<path d="M3 20L7 4h10l4 16M10 4v10M14 4v10M9 14h6"/>',
    balanci:'<path d="M3 8.5l18 6M12 11.5V19M9 19h6"/><circle cx="5" cy="6" r="1.4"/>',
    molla:'<path d="M6 9c0-3 3-4 6-4s6 1 6 4zM12 9l-3 2.5 6 2-6 2.5 3 2M8 20h8"/>',
    escalar:'<path d="M4 20L12 4l8 16M7.6 13h8.8M9.8 8.5h4.4M5.6 17h12.8"/>',
    castell:'<path d="M4 20V9l4-4 4 4v11M12 12h8v8M4 14h8M16 12V8l3 1.5-3 1.5"/>',
    caseta:'<path d="M4 11l8-6 8 6M6 10v10h12V10M10 20v-5h4v5"/>',
    sorral:'<path d="M6.5 10h11l-1.6 9H8.1zM8 10a4 4 0 0 1 8 0"/>',
    roda:'<circle cx="12" cy="13" r="7"/><path d="M12 6v14M5 13h14M12 3v3"/>',
    tirolina:'<path d="M3 6l18 4M9 7.4v5.6M7 13h4l-1 6"/>',
    panell:'<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M8 16v4M16 16v4M13 9h4M13 12h4"/><circle cx="9" cy="10.5" r="1.5"/>',
    adaptat:'<circle cx="10" cy="5" r="1.6"/><path d="M10 8v6h5l2 5M10 11h4M8 12.5a5 5 0 1 0 6.5 6"/>'
  };
  var FEATS = [
    {k:"font", label:"Font d'aigua", n:"font d'aigua"},
    {k:"lavabos", label:"Lavabos", n:"lavabos"},
    {k:"tancat", label:"Tancat", n:"tanca"},
    {k:"bancs", label:"Bancs", n:"bancs"},
    {k:"llum", label:"Il·luminació", n:"il·luminació"}
  ];
  var CRITERIA = [{k:"ombra", label:"Ombra"},{k:"neteja", label:"Neteja"},{k:"jocs", label:"Estat dels jocs"}];
  var FILTERS = [
    {k:"fav", label:"★ Preferits", test:function(v){ return isFav(v.p.id); }},
    {k:"solAra", label:"Sol ara", test:function(v){ return v.now.f != null && v.now.f <= 0.3; }},
    {k:"ombraAra", label:"Ombra ara", test:function(v){ return v.now.f != null && v.now.f >= 0.5; }},
    {k:"ombra", label:"Ombrívol a l'estiu", test:function(v){ return shadeNorm(v.p, v.st) >= 0.7; }},
    {k:"public", label:"Sense patis d'escola", test:function(v){ return !v.p.priv; }},
    {k:"net", label:"Net", test:function(v){ return v.st.neteja != null && v.st.neteja >= 4; }},
    {k:"font", label:"Font d'aigua a prop", test:function(v){ return hasFont(v.p); }},
    {k:"lavabos", label:"Lavabos a prop", test:function(v){ return hasWc(v.p); }},
    {k:"tancat", label:"Tancat", test:function(v){ return feat(v.p,"tancat"); }},
    {k:"llum", label:"Il·luminat", test:function(v){ return feat(v.p,"llum"); }},
    {k:"0-3", label:"Per a 0–3 anys", test:function(v){ return (v.p.edats||[]).indexOf("0-3") >= 0; }}
  ];

  var S = {
    loc: validLoc(LS.get("solparc.loc")) || EXAMPLE_LOC,
    tab: LS.get("solparc.tab") || "sol",
    parks: [], dbParks: [], reviews: {}, mode: "loading", ver: 0, rver: 0,
    myId: null, isOwner: false, canWrite: true, revReady: false, when: null,
    filters: {}, sort: "reco", q: "", limit: 40, favs: loadFavs(),
    openId: null, editId: null, draftCoords: null
  };
  var db = null, userNs = null;
  // Parcs preferits: es guarden només en aquest dispositiu.
  function loadFavs(){ var a = LS.get("solparc.favs"), o = {}; (Array.isArray(a) ? a : []).forEach(function(id){ if(typeof id === "string") o[id] = 1; }); return o; }
  function isFav(id){ return !!S.favs[id]; }
  function favCount(){ return Object.keys(S.favs).length; }
  function toggleFav(id){
    var on = !isFav(id);
    if(on) S.favs[id] = 1; else delete S.favs[id];
    LS.set("solparc.favs", Object.keys(S.favs));
    toast(on ? "Afegit als preferits." : "Llevat dels preferits.");
    renderAll(); if(MAP.inited) mapReq();
  }
  function favBtn(){
    var b = $("#dFav"); if(!b) return; var on = isFav(S.openId);
    b.setAttribute("aria-pressed", String(on)); b.classList.toggle("on", on);
    b.setAttribute("aria-label", on ? "Lleva dels preferits" : "Afig als preferits");
  }
  function validLoc(l){ return l && isNum(l.lat) && isNum(l.lon) && Math.abs(l.lat) <= 90 && Math.abs(l.lon) <= 180 ? l : null; }

  // ---------- OpenStreetMap parks with precomputed shade ----------
  var OSM = (function(){ try{ var el=document.getElementById("osmData"); return el ? JSON.parse(el.textContent) : null; }catch(e){ return null; } })();
  var OSM_BY_ID = {}, PN = OSM ? OSM.n : 0;
  // Perfil d'ombra de cada parc: 12 mesos × PN franges de mitja hora (UTC). '-' = sense sol; '0'..'9' i 'X' = desenes de %.
  function pv(prof, i){ var c = prof.charCodeAt(i); return c === 45 ? -1 : c === 88 ? 1 : (c - 48)/10; }
  function monthMix(d){
    var y=d.getUTCFullYear(), mi=d.getUTCMonth(), t=d.getTime(), mid=Date.UTC(y,mi,15), m0, m1, w;
    if(t >= mid){ m0=mi; m1=(mi+1)%12; w=(t-mid)/(Date.UTC(y,mi+1,15)-mid); }
    else { m1=mi; m0=(mi+11)%12; var prv=Date.UTC(y,mi-1,15); w=(t-prv)/(mid-prv); }
    return {o0:m0*PN, o1:m1*PN, w:w};
  }
  function profMix(prof, M, ms){
    var x = ((ms % 86400000)/3600000 - OSM.slot0)/OSM.step;
    if(!(x >= 0) || x > PN-1) return null;
    var k = x|0, f = x-k, k2 = k+1 > PN-1 ? PN-1 : k+1, sum = 0, wt = 0, v, q;
    v = pv(prof, M.o0+k);  q = (1-M.w)*(1-f); if(v >= 0){ sum += v*q; wt += q; }
    v = pv(prof, M.o0+k2); q = (1-M.w)*f;     if(v >= 0){ sum += v*q; wt += q; }
    v = pv(prof, M.o1+k);  q = M.w*(1-f);     if(v >= 0){ sum += v*q; wt += q; }
    v = pv(prof, M.o1+k2); q = M.w*f;         if(v >= 0){ sum += v*q; wt += q; }
    return wt > 0.15 ? sum/wt : null;
  }
  function summerShade(prof){
    var sum = 0, n = 0; for(var k=8;k<=24;k++){ var x = pv(prof, 6*PN+k); if(x >= 0){ sum += x; n++; } }
    return n ? sum/n : 0;
  }
  if(OSM && Array.isArray(OSM.parks)){
    OSM.parks.forEach(function(r){ r.ombra = r.s ? (function(s){ return s>=0.45 ? "molta" : s>=0.18 ? "parcial" : "poca"; })(summerShade(r.s)) : "parcial"; OSM_BY_ID[r.id] = r; });
  }

  // ---------- helpers ----------
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function isNum(n){ return typeof n === "number" && isFinite(n); }
  function fold(x){ return String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function feat(p,k){ return !!(p.feat && p.feat[k] === true); }

  // ---------- fonts d'aigua potable i lavabos públics (OpenStreetMap) ----------
  var AMEN = null, NEAR = {}, FONT_NEAR = 100, WC_NEAR = 300, AMEN_FAR = 1500;
  function amen(){
    if(AMEN) return AMEN;
    var d = {}; try{ d = JSON.parse(document.getElementById("amenData").textContent) || {}; }catch(e){ d = {}; }
    var F = [], str = String(d.f || "");
    for(var i = 0; i + 6 <= str.length; i += 6){
      var la = (parseInt(str.substr(i,3), 36) + 390000)/1e4, lo = (parseInt(str.substr(i+3,3), 36) - 5000)/1e4, q = toXY(la, lo);
      F.push({k:"f", i:F.length, la:la, lo:lo, x:q[0], y:q[1]});
    }
    var Wc = (Array.isArray(d.w) ? d.w : []).map(function(r, i){ var q = toXY(r[0], r[1]);
      return {k:"w", i:i, la:r[0], lo:r[1], x:q[0], y:q[1], fee:r[2], acc:r[3] === 1, nappy:r[4] === 1, oh:String(r[5] || "")}; });
    AMEN = {f:F, w:Wc}; return AMEN;
  }
  function nearOf(p){
    if(!p || !p.xy) return null;
    var key = p.xy[0].toFixed(0) + "," + p.xy[1].toFixed(0), c = NEAR[p.id];
    if(c && c.key === key) return c;
    var A = amen(), r = {key:key, f:null, fd:Infinity, w:null, wd:Infinity};
    A.f.forEach(function(a){ var d = Math.hypot(a.x - p.xy[0], a.y - p.xy[1]); if(d < r.fd){ r.fd = d; r.f = a; } });
    A.w.forEach(function(a){ var d = Math.hypot(a.x - p.xy[0], a.y - p.xy[1]); if(d < r.wd){ r.wd = d; r.w = a; } });
    return NEAR[p.id] = r;
  }
  function hasFont(p){ if(feat(p,"font")) return true; var n = nearOf(p); return !!n && n.fd <= FONT_NEAR; }
  function hasWc(p){ if(feat(p,"lavabos")) return true; var n = nearOf(p); return !!n && n.wd <= WC_NEAR; }
  function amenById(k, i){ var A = amen(); return (k === "f" ? A.f : A.w)[i] || null; }
  function wcBits(a){
    var b = [];
    if(a.fee === 0) b.push("gratuït"); else if(a.fee === 1) b.push("de pagament");
    if(a.acc) b.push("adaptat");
    if(a.nappy) b.push("amb canviador");
    return b;
  }
  function wcHours(a){ if(!a.oh) return ""; return a.oh === "24/7" ? "Obert les 24 hores" : "Horari: " + a.oh.replace(/Mo/g,"dl").replace(/Tu/g,"dt").replace(/We/g,"dc").replace(/Th/g,"dj").replace(/Fr/g,"dv").replace(/Sa/g,"ds").replace(/Su/g,"dg").replace(/Mar/g,"març").replace(/Oct/g,"oct.").replace(/Nov/g,"nov.").replace(/Feb/g,"febr."); }
  var INFO = {};
  function infoBtn(id, label){ return '<button type="button" class="info-btn" data-info="'+id+'" aria-expanded="'+(!!INFO[id])+'" aria-controls="'+id+'" aria-label="'+(label || "D&#39;on ix aquesta informació")+'">'+icon("info")+'</button>'; }
  function infoBody(id, html){ return '<p class="hint info-body" id="'+id+'"'+(INFO[id] ? '' : ' hidden')+'>'+html+'</p>'; }
  function h3i(title, id){ return '<h3 class="with-info"><span>'+title+'</span>'+infoBtn(id)+'</h3>'; }
  function icon(k, extra){ return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"' + (extra||"") + '>' + ICON[k] + '</svg>'; }
  function dec(n){ return n.toFixed(1).replace(".", ","); }
  var tf = new Intl.DateTimeFormat("ca-ES", {hour:"2-digit", minute:"2-digit"});
  var df = new Intl.DateTimeFormat("ca-ES", {weekday:"long", day:"numeric", month:"long"});
  function fmt(d){ return (d instanceof Date && !isNaN(d)) ? tf.format(d) : "--:--"; }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  var DIRS = ["nord","nord-est","est","sud-est","sud","sud-oest","oest","nord-oest"];
  function dirName(deg){ return DIRS[Math.round((((deg%360)+360)%360)/45) % 8]; }
  function capA(d){ return /^[aeiou]/.test(d) ? "cap a l'" + d : "cap al " + d; }
  function haversine(a,b,c,d){ var R=6371000, p=(c-a)*RAD, l=(d-b)*RAD; var x=Math.sin(p/2)*Math.sin(p/2)+Math.cos(a*RAD)*Math.cos(c*RAD)*Math.sin(l/2)*Math.sin(l/2); return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x)); }
  function bearing(a,b,c,d){ var l=(d-b)*RAD; var y=Math.sin(l)*Math.cos(c*RAD); var x=Math.cos(a*RAD)*Math.sin(c*RAD)-Math.sin(a*RAD)*Math.cos(c*RAD)*Math.cos(l); return (Math.atan2(y,x)/RAD+360)%360; }
  function fmtDist(m){ return m < 1000 ? (Math.round(m/10)*10) + " m" : dec(m/1000) + " km"; }
  function ago(ts){ if(!isNum(ts)) return ""; var d = Math.floor((Date.now()-ts)/86400000); if(d<=0) return "hui"; if(d===1) return "ahir"; if(d<14) return "fa " + d + " dies"; if(d<60) return "fa " + Math.round(d/7) + " setmanes"; return "fa " + Math.round(d/30) + " mesos"; }
  function parseCoords(s){ var m = String(s||"").trim().match(/^(-?\d{1,3}(?:\.\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:\.\d+)?)$/); if(!m) return null; var a=parseFloat(m[1]), b=parseFloat(m[2]); if(Math.abs(a)>90||Math.abs(b)>180) return null; return {lat:a, lon:b}; }
  function newId(){ return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
  var toastTimer;
  function toastHome(){ var t=$("#toast"), open=document.querySelectorAll("dialog[open]"), host=open.length ? open[open.length-1] : document.body; if(t.parentNode!==host) host.appendChild(t); }
  function toast(msg){ var t=$("#toast"); toastHome(); t.textContent=msg; t.hidden=false; clearTimeout(toastTimer); toastTimer=setTimeout(function(){ t.hidden=true; }, 4200); }
  // un <dialog> modal tapa tot el que queda fora: l'avís ha d'anar sempre dins del que estiga obert
  function showSheet(d){ if(!d.open) d.showModal(); toastHome(); }

  // ---------- sun ----------
  function hasSun(){ return typeof SunCalc !== "undefined"; }
  function season(d, lat){ var m=d.getMonth(); if(lat<0) m=(m+6)%12; if(m>=5 && m<=8) return "estiu"; if(m===11 || m<=1) return "hivern"; return "mig"; }
  function hotThr(se){ return se==="estiu" ? 40 : se==="mig" ? 52 : 90; }
  // Quant es busca el sol: 0 = gens, 1 = molt. Amb la temperatura real si la tenim; si no, segons el mes.
  var COLD_M = [1,1,.6,.3,0,0,0,0,0,.2,.7,1];
  function coldOf(now, temp){
    if(temp != null) return Math.max(0, Math.min(1, (20 - temp)/8));
    var m = now.getMonth(); return COLD_M[S.loc.lat < 0 ? (m+6)%12 : m];
  }
  // ---------- temperatura, índex UV i vitamina D ----------
  // Dades reals d'Open-Meteo quan la pàgina pot connectar-s'hi (GitHub Pages). Si no, UV estimat amb cel serè.
  var WX = {data:null, key:null, at:0, state:"idle"};
  var NET = typeof SP_NET === "undefined" ? true : !!SP_NET;
  function wxKey(){ return S.loc.lat.toFixed(2) + "," + S.loc.lon.toFixed(2); }
  function wxLoad(){
    var k = wxKey();
    if(WX.key !== k){ var c = LS.get("solparc.wx"); if(c && c.key === k && c.data && Date.now() - c.at < 3*3600e3){ WX.data = c.data; WX.key = k; WX.at = c.at; } }
    if(!NET || WX.state === "loading" || WX.state === "fail") return;
    if(WX.key === k && Date.now() - WX.at < 3600e3) return;
    WX.state = "loading";
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + S.loc.lat.toFixed(3) + "&longitude=" + S.loc.lon.toFixed(3) +
      "&hourly=temperature_2m,uv_index&past_days=1&forecast_days=16&timezone=GMT&timeformat=unixtime";
    fetch(url).then(function(r){ if(!r.ok) throw new Error("http " + r.status); return r.json(); }).then(function(j){
      var h = j && j.hourly; if(!h || !Array.isArray(h.time) || !h.time.length) throw new Error("buit");
      WX.data = {t:h.time, temp:h.temperature_2m || [], uv:h.uv_index || []}; WX.key = k; WX.at = Date.now(); WX.state = "ok";
      LS.set("solparc.wx", {key:k, at:WX.at, data:WX.data});
      renderAll();
    }).catch(function(){ WX.state = "fail"; if(S.tab === "sol") renderWx(ctxNow()); });
  }
  function wxAt(ms){
    if(!WX.data || WX.key !== wxKey()) return null;
    var t = WX.data.t, s = ms/1000, n = t.length;
    if(s < t[0] || s > t[n-1]) return null;
    var i = 0; while(i < n - 1 && t[i+1] <= s) i++;
    function lerp(a){ var a0 = a[i], a1 = a[Math.min(i+1, n-1)]; if(a0 == null) return a1 == null ? null : a1; if(a1 == null || i === n-1) return a0; var f = (s - t[i])/((t[i+1] - t[i]) || 1); return a0 + (a1 - a0)*f; }
    return {temp:lerp(WX.data.temp), uv:lerp(WX.data.uv)};
  }
  // Índex UV amb cel serè a partir de l'altura del sol (aproximació de Madronich, 300 DU d'ozó).
  function uvClear(alt){ return alt <= 0 ? 0 : 11.5*Math.pow(Math.sin(alt*RAD), 2.42); }
  var UVL = [[3,"Baix","uv-0"],[6,"Moderat","uv-1"],[8,"Alt","uv-2"],[11,"Molt alt","uv-3"],[99,"Extrem","uv-4"]];
  function uvLevel(u){ var r = Math.round(u); for(var i=0;i<UVL.length;i++) if(r < UVL[i][0]) return {label:UVL[i][1], cls:UVL[i][2], i:i}; return {label:"Extrem", cls:"uv-4", i:4}; }
  var VD_ALT = 45, VD_MIN = 25;
  function vitD(alt, uv){
    if(alt <= 0) return {k:"no", label:"No", t:"És de nit."};
    if(alt < VD_MIN || uv < 1) return {k:"no", label:"No", t:"El sol està massa baix: els rajos UVB que fan la vitamina D no arriben a la pell."};
    if(alt >= VD_ALT && uv >= 3) return {k:"si", label:"Sí", t:"Amb uns minuts de sol en braços i cames ja se'n fa. Si hi esteu més estona, poseu-vos protecció."};
    return {k:"poca", label:"Poca", t:"Se'n fa poca: cal estar més estona al sol que a l'estiu" + (uv < 3 && alt >= VD_ALT ? ", i els núvols encara la reduïxen." : ".")};
  }
  var VD_SEASON = {};
  function vdSeason(year){
    var key = year + "|" + S.loc.lat.toFixed(1); if(VD_SEASON[key] !== undefined) return VD_SEASON[key];
    var first = null, last = null;
    for(var d = new Date(year, 0, 1, 12); d.getFullYear() === year; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12)){
      var sn = SunCalc.getTimes(d, S.loc.lat, S.loc.lon).solarNoon, a = altAt(sn);
      if(a >= VD_ALT){ if(!first) first = new Date(d); last = new Date(d); }
    }
    return VD_SEASON[key] = first ? {from:first, to:last} : null;
  }
  var fmtDM = new Intl.DateTimeFormat("ca-ES", {day:"numeric", month:"long"});
  function renderWx(ctx){
    var box = $("#wxPanel"); if(!box || !ctx.ok) return;
    wxLoad();
    var w = wxAt(ctx.now.getTime()), real = !!(w && w.uv != null);
    var uv = real ? Math.max(0, w.uv) : uvClear(ctx.alt), lv = uvLevel(uv), vd = vitD(ctx.alt, uv);
    var temp = w && w.temp != null ? Math.round(w.temp) : null;
    $("#wxTitle").textContent = ctx.live ? "Temperatura, UV i vitamina D ara" : "Temperatura, UV i vitamina D a eixa hora";
    var tiles = [
      '<div class="wx-tile"><span class="wx-k">Temperatura</span><b class="wx-v">'+(temp != null ? temp + "<small>°C</small>" : "–")+'</b><span class="wx-s">'+(temp == null ? (NET && WX.state === "loading" ? "Carregant…" : "Sense dades") : temp >= 32 ? "Molta calor" : temp >= 27 ? "Calor" : temp <= 10 ? "Fred" : temp <= 15 ? "Fresc" : "Agradable")+'</span></div>',
      '<div class="wx-tile '+lv.cls+'"><span class="wx-k">Índex UV'+(real ? "" : "*")+'</span><b class="wx-v">'+Math.round(uv)+'</b><span class="wx-s">'+lv.label+'</span></div>',
      '<div class="wx-tile vd-'+vd.k+'"><span class="wx-k">Vitamina D</span><b class="wx-v">'+vd.label+'</b><span class="wx-s">'+(vd.k === "si" ? "Bon moment" : vd.k === "poca" ? "Cal més temps" : "No se'n fa")+'</span></div>'
    ];
    var notes = [];
    if(lv.i >= 1) notes.push(lv.i >= 3 ? "UV molt alt: eviteu el sol directe de 12 a 17 h; ombra, gorra, samarreta i crema per als xiquets." : "Amb UV " + lv.label.toLowerCase() + ", gorra, ulleres de sol i crema, sobretot a migdia.");
    if(temp != null && temp >= 30) notes.push("Fa calor: busqueu ombra i porteu aigua.");
    notes.push(vd.t);
    // finestra del dia i època de l'any
    var on = ctx.samples.filter(function(x){ return x.alt >= VD_ALT; }), maxAlt = 0;
    ctx.samples.forEach(function(x){ if(x.alt > maxAlt) maxAlt = x.alt; });
    var dayLine;
    if(on.length) dayLine = "Hores amb el sol per damunt de " + VD_ALT + "° " + dayOf(ctx.now) + ": <b>" + fmt(on[0].t) + "–" + fmt(on[on.length-1].t) + "</b>. És quan més vitamina D es fa (si no està molt núvol).";
    else {
      var se = vdSeason(ctx.now.getFullYear());
      dayLine = cap(dayName(ctx.now)) + " el sol no passa de " + Math.round(maxAlt) + "° a migdia: es fa poca vitamina D i cal més estona al sol." +
        (se ? " A aquesta latitud (" + dec(Math.abs(S.loc.lat)) + "° " + (S.loc.lat >= 0 ? "N" : "S") + ") el sol supera els " + VD_ALT + "° a migdia del " + fmtDM.format(se.from) + " al " + fmtDM.format(se.to) + "." : "");
    }
    var src = real ? "Temperatura i UV: Open-Meteo" + (WX.at ? ", actualitzat a les " + fmt(new Date(WX.at)) : "") + "."
      : "*UV estimat per a un dia serè amb l'altura del sol" + (NET ? (WX.state === "fail" ? " (no s'ha pogut connectar amb Open-Meteo)." : ".") : ": aquesta còpia de l'app no pot consultar el temps. La versió web pública mostra la temperatura i l'UV reals.");
    box.innerHTML = '<div class="wx-tiles">' + tiles.join("") + '</div>' +
      '<ul class="wx-notes">' + notes.map(function(n){ return '<li>' + esc(n) + '</li>'; }).join("") + '</ul>' +
      '<p class="wx-day">' + dayLine + '</p>' +
      infoBody("iWx", esc(src) + ' La vitamina D s\'estima amb l\'altura del sol i l\'índex UV.');
    var wb = $("#wxInfo"); if(wb) wb.setAttribute("aria-expanded", String(!!INFO.iWx));
  }

  function altAt(t){ return SunCalc.getPosition(t, S.loc.lat, S.loc.lon).altitude / RAD; }
  function segments(samples, thr){
    var segs=[];
    for(var i=0;i<samples.length-1;i++){
      var a=samples[i].alt, k = a<0 ? "nit" : (a>thr ? "calor" : "bo"), last=segs[segs.length-1];
      if(last && last.kind===k) last.to=samples[i+1].t; else segs.push({from:samples[i].t, to:samples[i+1].t, kind:k});
    }
    return segs;
  }
  function goodText(segs){ var g=segs.filter(function(s){ return s.kind==="bo"; }); return g.length ? g.map(function(s){ return fmt(s.from)+"–"+fmt(s.to); }).join(" · ") : "cap franja"; }
  // ---------- quan: ara o un altre dia i hora triats ----------
  // S.when = null → temps real; un nombre (ms) → l'app ho calcula tot per a eixe moment.
  var fmtDayLong = new Intl.DateTimeFormat("ca-ES", {weekday:"long", day:"numeric", month:"long"});
  var fmtDayWd = new Intl.DateTimeFormat("ca-ES", {weekday:"long", day:"numeric"});
  var fmtDayChip = new Intl.DateTimeFormat("ca-ES", {weekday:"short", day:"numeric"});
  function isLive(){ return S.when == null; }
  function sameDay(a, b){ return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); }
  function addDays(d, n){ var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function dayWord(d){ var t = new Date(); if(sameDay(d, t)) return "hui"; if(sameDay(d, addDays(t, 1))) return "demà"; if(sameDay(d, addDays(t, -1))) return "ahir"; return null; }
  function dayName(d){ return dayWord(d) || fmtDayWd.format(d); }
  function dayOf(d){ var w = dayWord(d); return w ? "de " + w : "del " + fmtDayWd.format(d); }
  function AT(ctx){ return ctx.live ? "ara" : "a les " + fmt(ctx.now); }
  var ctxCache = null;
  function ctxNow(){ return ctxAt(S.when == null ? new Date() : new Date(S.when), S.when == null); }
  function ctxAt(now, live){
    var se = season(now, S.loc.lat), thr = hotThr(se), wt = wxAt(now.getTime()), temp = wt ? wt.temp : null, cold = coldOf(now, temp);
    if(!hasSun()) return {ok:false, cold:cold, temp:temp, live:live, now:now, se:se, thr:thr, M:monthMix(now)};
    var pos = SunCalc.getPosition(now, S.loc.lat, S.loc.lon);
    if(pos.altitude/RAD > thr) cold = Math.min(cold, .4);   // amb el sol tan alt, encara que faça fresca, no s'envia ningú al sol
    var key = now.toDateString() + S.loc.lat + "," + S.loc.lon;
    if(!ctxCache || ctxCache.key !== key){
      var start = new Date(now); start.setHours(0,0,0,0);
      var samples = [];
      for(var i=0;i<=144;i++){ var t=new Date(start.getTime()+i*600000); samples.push({t:t, ms:t.getTime(), alt:altAt(t)}); }
      var times = SunCalc.getTimes(now, S.loc.lat, S.loc.lon);
      var tm = new Date(now.getTime()+86400000);
      ctxCache = {key:key, start:start, samples:samples, times:times, tomorrow:SunCalc.getTimes(tm, S.loc.lat, S.loc.lon)};
    }
    return {ok:true, cold:cold, temp:temp, live:live, now:now, se:se, thr:thr, M:monthMix(now), alt:pos.altitude/RAD, az:(pos.azimuth/RAD+180+360)%360,
            samples:ctxCache.samples, start:ctxCache.start, times:ctxCache.times, tomorrow:ctxCache.tomorrow};
  }
  function nextGood(ctx, thr){ var s = segments(ctx.samples, thr).filter(function(x){ return x.kind==="bo" && x.from > ctx.now; })[0]; return s ? s.from : null; }

  function mainStatus(ctx){
    var alt=ctx.alt, t=ctx.times, dir=dirName(ctx.az);
    var sunrise = ctx.now < t.sunrise ? t.sunrise : ctx.tomorrow.sunrise;
    if(alt < -6) return {k:"night", badge:"De nit", t:ctx.live ? "Ara és de nit" : "És de nit", d:"Només tenen sentit els parcs il·luminats. El sol eixirà a les " + fmt(sunrise) + "."};
    if(alt < 0) return ctx.now < t.solarNoon
      ? {k:"twilight", badge:"Clarejant", t:"Està clarejant", d:"El sol eixirà a les " + fmt(t.sunrise) + ". Fresqueta i parcs tranquils."}
      : {k:"twilight", badge:"Crepuscle", t:"El sol ja s'ha post", d:"Queda poca llum: millor un parc il·luminat i a prop de casa."};
    if(alt > ctx.thr){ var ng = nextGood(ctx, ctx.thr); return {k:"hot", badge:"Sol fort", t:"Busqueu ombra", d:"El sol està a " + Math.round(alt) + "° " + capA(dir) + ". Als parcs sense ombra el terra i els tobogans poden cremar" + (ng ? "; allí, millor a partir de les " + fmt(ng) : "") + "."}; }
    if(ctx.cold >= .5) return {k:"mild", badge:ctx.temp == null ? "Època de fresca" : ctx.temp <= 12 ? "Fa fred" : "Fa fresca", t:"Busqueu el sol",
      d:(ctx.temp == null ? "" : Math.round(ctx.temp) + " °C. ") + "El sol està a " + Math.round(alt) + "° " + capA(dir) + ": els parcs on toca el sol seran els més agradables."};
    if(ctx.now > t.goldenHour && ctx.now < t.sunset) return {k:"golden", badge:"Hora daurada", t:"Moment ideal per al parc", d:"Llum suau i menys calor fins a la posta, a les " + fmt(t.sunset) + "."};
    return {k:"good", badge:"Bona hora", t:"Bon moment per a eixir", d:"El sol està a " + Math.round(alt) + "° " + capA(dir) + " i no pica massa."};
  }

  // ---------- park model ----------
  var RIDX = {ver:-1, by:{}, stats:{}};
  function reviewIndex(){
    if(RIDX.ver === S.rver) return RIDX;
    var by = {};
    for(var uid in S.reviews){ var items = S.reviews[uid]; if(!items || typeof items !== "object") continue;
      for(var pid in items){ var r = items[pid]; if(r && typeof r === "object") (by[pid] = by[pid] || []).push({uid:uid, r:r}); } }
    RIDX = {ver:S.rver, by:by, stats:{}};
    return RIDX;
  }
  function parkStats(pid){
    var ix = reviewIndex();
    if(ix.stats[pid]) return ix.stats[pid];
    var rs = (ix.by[pid] || []).slice();
    function avg(k){ var v=rs.map(function(x){ return x.r[k]; }).filter(function(n){ return isNum(n) && n>=1 && n<=5; }); return v.length ? v.reduce(function(a,b){return a+b;},0)/v.length : null; }
    var o = {count:rs.length, ombra:avg("ombra"), neteja:avg("neteja"), jocs:avg("jocs")};
    var parts=[o.ombra,o.neteja,o.jocs].filter(function(x){ return x!=null; });
    o.global = parts.length ? parts.reduce(function(a,b){return a+b;},0)/parts.length : null;
    var lastClean = rs.filter(function(x){ return isNum(x.r.neteja); }).map(function(x){ return x.r.updatedAt; }).filter(isNum).sort(function(a,b){ return a-b; }).pop();
    o.lastClean = lastClean || null;
    o.list = rs.sort(function(a,b){ return (b.r.updatedAt||0) - (a.r.updatedAt||0); });
    ix.stats[pid] = o;
    return o;
  }
  function shadeNorm(p, st){ var base=(SHADE[p.ombra]||SHADE.parcial).v; var v = st.ombra!=null ? st.ombra*0.6 + base*0.4 : base; return (v-1)/4; }
  function shadeAt(p, st, ms, M){
    var f = profMix(p.prof, M, ms);
    if(f == null) return null;
    return st && st.ombra != null ? f*0.75 + ((st.ombra-1)/4)*0.25 : f;
  }
  function sampleKind(p, st, ctx, s){
    if(s.alt < 0) return "nit";
    var f = shadeAt(p, st, s.ms, ctx.M);
    if(s.alt > ctx.thr + (f == null ? 1 : f)*35) return "calor";
    return ctx.cold >= .5 && f != null && f > .7 ? "fred" : "bo";
  }
  function profSegments(p, st, ctx){
    var segs = [], ss = ctx.samples;
    for(var i=0;i<ss.length-1;i++){
      var k = sampleKind(p, st, ctx, ss[i]), last = segs[segs.length-1];
      if(last && last.kind===k) last.to = ss[i+1].t; else segs.push({from:ss[i].t, to:ss[i+1].t, kind:k});
    }
    return segs;
  }
  function nextGoodProf(p, st, ctx){
    var ss = ctx.samples, now = ctx.now.getTime();
    for(var i = Math.max(0, Math.floor((now - ss[0].ms)/600000)); i < ss.length-1; i++){
      if(ss[i].ms > now && sampleKind(p, st, ctx, ss[i]) === "bo") return ss[i].t;
    }
    return null;
  }
  // Estat d'un parc ara. Els trams del dia (segsOf) només es calculen quan s'obri la fitxa.
  function parkNowProf(p, st, ctx){
    var f = shadeAt(p, st, ctx.now.getTime(), ctx.M), pct = f==null ? null : Math.round(f*100);
    function out(kind, fit, text, short){ return {kind:kind, fit:fit, text:text, short:short || text, f:f, pct:pct}; }
    if(ctx.alt < -4) return feat(p,"llum") ? out("cool", .45, "De nit, però està il·luminat") : out("off", .05, "De nit i sense il·luminació");
    if(ctx.alt < 0 || f == null) return out("cool", .4, ctx.live ? "Poca llum ara mateix" : "Poca llum " + AT(ctx));
    if(ctx.alt > ctx.thr + f*35){
      var ng = nextGoodProf(p, st, ctx), tail = ng ? " · millor a partir de les " + fmt(ng) : "";
      return out("hot", .2, "Massa sol " + AT(ctx) + ": només " + pct + "% a l'ombra" + tail, "Massa sol " + AT(ctx) + tail);
    }
    var warm = ctx.alt > 25 ? 0.75 + 0.25*f : 1, fit = (1 - ctx.cold)*warm + ctx.cold*(1 - 0.8*f);
    if(ctx.cold >= .5){
      var o = f > 0.7 ? out("cool", fit, cap(AT(ctx)) + " està quasi tot a l'ombra (" + pct + "%): pot fer fred", "Quasi tot a l'ombra: pot fer fred")
        : f <= 0.3 ? out("good", fit, "Assolellat " + AT(ctx) + " · " + (100-pct) + "% al sol", "Assolellat " + AT(ctx))
        : out("good", fit, "Sol i ombra " + AT(ctx) + " · " + (100-pct) + "% al sol", "Sol i ombra " + AT(ctx));
      o.cold = true; return o;
    }
    return out("good", fit, "Bon moment " + AT(ctx) + " · " + pct + "% a l'ombra", "Bon moment " + AT(ctx));
  }
  function parkNow(p, st, ctx){
    if(p.prof) return parkNowProf(p, st, ctx);
    var sn = shadeNorm(p, st), thr = ctx.thr + sn*35;
    function out(kind, fit, text){ return {kind:kind, fit:fit, text:text, short:text, thr:thr}; }
    if(ctx.alt < -4) return feat(p,"llum") ? out("cool", .45, "De nit, però està il·luminat") : out("off", .05, "De nit i sense il·luminació");
    if(ctx.alt > thr){ var ng = nextGood(ctx, thr); return out("hot", .2, "Massa sol " + AT(ctx) + (ng ? " · millor a partir de les " + fmt(ng) : "")); }
    if(ctx.cold >= .5 && sn>0.7 && ctx.alt>0) return out("cool", 1 - 0.8*sn*ctx.cold, "Obert, però amb tanta ombra pot fer fred");
    if(ctx.alt < 0) return out("cool", .4, ctx.live ? "Poca llum ara mateix" : "Poca llum " + AT(ctx));
    return out("good", 1 - 0.8*sn*ctx.cold, "Bon moment per anar-hi " + AT(ctx));
  }
  function segsOf(v, ctx){
    if(!ctx.ok) return [];
    var n = v.now;
    return n._segs || (n._segs = v.p.prof ? profSegments(v.p, v.st, ctx) : segments(ctx.samples, n.thr));
  }
  var VC = {key:null, map:{}, list:[]};
  function viewKey(ctx){ return Math.floor(ctx.now.getTime()/60000) + (ctx.live ? "L" : "P") + "|" + S.ver + "|" + S.rver + "|" + S.loc.lat + "," + S.loc.lon + "|" + (ctx.ok ? 1 : 0) + "|" + ctx.cold.toFixed(2); }
  function getViews(ctx){
    var key = viewKey(ctx);
    if(VC.key !== key){ var m = {}; VC = {key:key, map:m, list:S.parks.map(function(p){ var v = view(p, ctx); m[p.id] = v; return v; })}; }
    return VC.list;
  }
  function viewOf(p, ctx){ getViews(ctx); return VC.map[p.id] || view(p, ctx); }
  function view(p, ctx){
    var st = parkStats(p.id), hasLoc = isNum(p.lat) && isNum(p.lon);
    var d = hasLoc ? haversine(S.loc.lat, S.loc.lon, p.lat, p.lon) : null;
    var b = hasLoc ? bearing(S.loc.lat, S.loc.lon, p.lat, p.lon) : null;
    var now = ctx.ok ? parkNow(p, st, ctx) : {kind:"good", text:"", short:"", fit:.5};
    if(ctx.ok && (ctx.alt < 0 || (p.prof && now.f == null))) now.dark = true;
    var q = st.global!=null ? (st.global-1)/4 : .5, df = d==null ? .2 : 1/(1+d/600);
    return {p:p, st:st, d:d, b:b, now:now, score: (now.fit*.45 + q*.15 + df*.4)*(p.priv ? .5 : 1)};
  }
  // Jocs de la zona: {clau: quantitat}. Els que marquen les famílies manen; si no n'hi ha, els d'OpenStreetMap.
  function jocsOf(p, b){
    var o = {}, bj = b && b.j && typeof b.j === "object" ? b.j : null;
    if(Array.isArray(p.jocs)){ p.jocs.forEach(function(k){ if(JOC_BY[k]) o[k] = bj && bj[k] > 1 ? bj[k] : 1; }); return o; }
    if(bj) for(var k in bj) if(JOC_BY[k] && bj[k] > 0) o[k] = bj[k];
    return o;
  }
  function cleanPark(id, raw, base){
    var p = raw || {}, b = base || null;
    var edats = Array.isArray(p.edats) ? p.edats : (b && Array.isArray(b.e) ? b.e : []);
    var name = String(p.name || (b && b.n) || "Parc sense nom").slice(0,80);
    var lat = isNum(p.lat) ? p.lat : (b ? b.la : null), lon = isNum(p.lon) ? p.lon : (b ? b.lo : null);
    if(!isNum(lat) || !isNum(lon)){ lat = null; lon = null; }
    return {id:id, name:name, key:fold(name), lat:lat, lon:lon, xy: lat == null ? null : toXY(lat, lon),
      ombra: SHADE[p.ombra] ? p.ombra : (b && b.ombra) || "parcial",
      terra: GROUND[p.terra] ? p.terra : (b && GROUND[b.t]) ? b.t : null,
      jocs: jocsOf(p, b), jocsFam: Array.isArray(p.jocs),
      edats: edats.filter(function(a){ return AGES.some(function(x){ return x.k===a; }); }),
      feat: (p.feat && typeof p.feat==="object") ? p.feat : {}, nota: String(p.nota||"").slice(0,160),
      createdBy: typeof p.createdBy==="string" ? p.createdBy : null, createdAt: isNum(p.createdAt)?p.createdAt:null,
      priv: b && b.x || 0, osm: !!b, prof: b && b.s ? b.s : null, area: b ? b.a : null, autoName: !!(b && b.u && (!p.name || p.name === b.n)), edited: !!(b && raw)};
  }
  function rebuildParks(){
    var over = {}, list = [];
    S.dbParks.forEach(function(d){ if(d && d.id) over[d.id] = d; });
    if(OSM && OSM.parks) OSM.parks.forEach(function(b){ list.push(cleanPark(b.id, over[b.id] || null, b)); });
    S.dbParks.forEach(function(d){ if(d && d.id && !OSM_BY_ID[d.id]) list.push(cleanPark(d.id, d)); });
    S.parks = list; S.ver++;
  }

  // ---------- rendering ----------
  function renderSky(ctx){
    var svg=$("#sky"), W=340, base=92, top=10;
    function y(a){ return a>=0 ? base - Math.min(a,80)/80*(base-top) : base + Math.min(-a,20)/20*20; }
    function x(t){ return (t - ctx.start)/86400000*W; }
    var pts = ctx.samples.map(function(s){ return [x(s.t), y(s.alt), s.alt]; });
    var line = "M" + pts.map(function(p){ return p[0].toFixed(1)+","+p[1].toFixed(1); }).join(" L");
    var area = "M0," + base + " L" + pts.map(function(p){ return p[0].toFixed(1)+","+Math.min(p[1],base).toFixed(1); }).join(" L") + " L" + W + "," + base + " Z";
    var hot = "", thrY = y(ctx.thr), reach = ctx.samples.some(function(s){ return s.alt > ctx.thr; });
    if(reach){
      var inHot=false;
      pts.forEach(function(p){ if(p[2]>ctx.thr){ hot += (inHot?" L":" M") + p[0].toFixed(1)+","+p[1].toFixed(1); inHot=true; } else inHot=false; });
    }
    var nx = x(ctx.now), ny = y(ctx.alt);
    var o = [];
    o.push('<defs><clipPath id="above"><rect x="0" y="0" width="'+W+'" height="'+base+'"/></clipPath>' +
      '<linearGradient id="skyFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sun)" stop-opacity=".42"/><stop offset="1" stop-color="var(--sun)" stop-opacity=".04"/></linearGradient></defs>');
    o.push('<path d="'+area+'" fill="url(#skyFill)"/>');
    o.push('<line x1="0" y1="'+base+'" x2="'+W+'" y2="'+base+'" stroke="var(--ink-soft)" stroke-opacity=".5" stroke-width="1"/>');
    if(reach){
      o.push('<line x1="0" y1="'+thrY.toFixed(1)+'" x2="'+W+'" y2="'+thrY.toFixed(1)+'" stroke="var(--hot)" stroke-dasharray="3 4" stroke-width="1"/>');
      var left = x(ctx.now) > W-110;
      o.push('<text x="'+(left ? 2 : W-2)+'" y="'+(thrY-4).toFixed(1)+'" text-anchor="'+(left ? "start" : "end")+'" font-size="9" fill="var(--hot)" font-family="Atkinson Hyperlegible, sans-serif">sol fort sense ombra</text>');
    }
    o.push('<path d="'+line+'" fill="none" stroke="var(--ink-soft)" stroke-opacity=".55" stroke-width="1.5"/>');
    o.push('<path d="'+line+'" fill="none" stroke="var(--sun)" stroke-width="3" stroke-linecap="round" clip-path="url(#above)"/>');
    if(hot) o.push('<path d="'+hot+'" fill="none" stroke="var(--hot)" stroke-width="3.5" stroke-linecap="round"/>');
    o.push('<line x1="'+nx.toFixed(1)+'" y1="4" x2="'+nx.toFixed(1)+'" y2="'+(base+20)+'" stroke="var(--ink)" stroke-opacity=".35" stroke-dasharray="2 3"/>');
    if(ctx.alt > 0) o.push('<circle cx="'+nx.toFixed(1)+'" cy="'+ny.toFixed(1)+'" r="14" fill="var(--sun)" fill-opacity=".22"/>');
    o.push('<circle cx="'+nx.toFixed(1)+'" cy="'+ny.toFixed(1)+'" r="7.5" fill="'+(ctx.alt>0?'var(--sun)':'var(--night)')+'" stroke="var(--surface)" stroke-width="2.5"/>');
    var labX = Math.max(14, Math.min(W-14, nx));
    o.push('<text x="'+labX.toFixed(1)+'" y="'+(base+32)+'" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--ink)" font-family="IBM Plex Mono, monospace">'+(ctx.live ? "ara" : fmt(ctx.now))+'</text>');
    [0,6,12,18,24].forEach(function(h){ var hx=h/24*W; if(Math.abs(hx-nx)<18) return; o.push('<text x="'+hx+'" y="'+(base+32)+'" text-anchor="'+(h===0?'start':h===24?'end':'middle')+'" font-size="9" fill="var(--ink-soft)" font-family="IBM Plex Mono, monospace">'+h+'h</text>'); });
    svg.innerHTML = o.join("");
    skyStart = ctx.start.getTime();
  }
  var skyStart = null;

  function renderFacts(ctx){
    var t=ctx.times;
    var compass = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="var(--line)" stroke-width="1.5"/><g transform="rotate('+ctx.az.toFixed(0)+' 12 12)"><path d="M12 4l3 8h-6z" fill="var(--sun)"/><path d="M12 20l3-8h-6z" fill="var(--ink-soft)" fill-opacity=".35"/></g></svg>';
    var items = [
      ["Altura del sol", Math.round(ctx.alt) + "°"],
      ["Direcció", compass + '<span style="font-family:var(--body); font-size:.9rem">' + cap(dirName(ctx.az)) + '</span>'],
      ["Eixida", fmt(t.sunrise)],
      ["Migdia solar", fmt(t.solarNoon)],
      ["Hora daurada", fmt(t.goldenHour)],
      ["Posta", fmt(t.sunset)]
    ];
    $("#facts").innerHTML = items.map(function(i){ return '<div class="fact"><dt>'+i[0]+'</dt><dd>'+i[1]+'</dd></div>'; }).join("");
  }

  function dayBar(segs, ctx){
    if(!segs.length) return "";
    var span = 86400000;
    return '<div class="daybar">' + segs.map(function(s){ return '<span class="seg '+s.kind+'" style="left:'+((s.from-ctx.start)/span*100).toFixed(2)+'%;width:'+((s.to-s.from)/span*100+0.15).toFixed(2)+'%"></span>'; }).join("") +
      '<span class="now" style="left:'+((ctx.now-ctx.start)/span*100).toFixed(2)+'%"></span></div>' +
      '<div class="daybar-axis"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span></div>';
  }

  function renderWindows(ctx){
    var rows = [
      {label:"Parcs sense ombra", thr:ctx.thr},
      {label:"Parcs amb ombra parcial", thr:ctx.thr + 0.5*35},
      {label:"Parcs amb molta ombra", thr:ctx.thr + 35}
    ];
    rows.forEach(function(r){ r.segs = segments(ctx.samples, r.thr); r.txt = goodText(r.segs); });
    var same = rows.every(function(r){ return r.txt === rows[0].txt; });
    if(same) rows = [{label:"Qualsevol parc", segs:rows[0].segs, txt:rows[0].txt}];
    $("#windows").innerHTML = rows.map(function(r){
      return '<div class="win-row"><div class="win-label"><strong>'+r.label+'</strong><span class="mono" style="font-size:.8rem">'+r.txt+'</span></div>'+dayBar(r.segs, ctx)+'</div>';
    }).join("") + (same ? '<p class="hint" style="margin-top:8px">'+cap(dayWord(ctx.now) || "eixe dia")+' el sol no arriba a picar fort: '+(ctx.cold >= .5 ? "millor les hores centrals i els parcs on toca el sol." : "mentre hi haja llum, tant fa si el parc té ombra o no.")+'</p>' : '') + '<div class="legend"><span><i style="background:var(--shade)"></i>Bona hora</span>'+(same ? '' : '<span><i style="background:var(--hot)"></i>Massa sol</span>')+'<span><i style="background:color-mix(in srgb,var(--night) 30%,transparent)"></i>Sense sol</span></div>';
  }

  function miniTags(p){
    return FEATS.filter(function(f){ return f.k === "font" ? hasFont(p) : f.k === "lavabos" ? hasWc(p) : feat(p,f.k); }).map(function(f){ return '<span title="'+esc(f.label)+'">'+icon(f.k)+'</span>'; }).join("");
  }
  var RING = 2*Math.PI*17;
  function gauge(v){
    var n = v.now, k = n.kind;
    if(n.pct == null){
      return '<span class="pr-gauge k-'+k+'" aria-hidden="true"><span class="ring ic-only">'+icon(n.dark ? "lluna" : (v.p.ombra==="poca" ? "sol" : "ombra"))+'</span>' +
        '<span class="g-cap">'+(n.dark ? "de nit" : esc(SHADE[v.p.ombra].label.toLowerCase()))+'</span></span>';
    }
    var gp = n.cold ? 100 - n.pct : n.pct;
    return '<span class="pr-gauge k-'+k+'" role="img" aria-label="'+gp+(n.cold ? '% al sol' : '% a l\'ombra')+(isLive() ? ' ara' : '')+'"><span class="ring"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" class="g-bg"/>' +
      '<circle cx="20" cy="20" r="17" class="g-fg" stroke-dasharray="'+(RING*gp/100).toFixed(1)+' '+RING.toFixed(1)+'" transform="rotate(-90 20 20)"/></svg><b>'+gp+'<small>%</small></b></span><span class="g-cap">'+(n.cold ? 'sol' : 'ombra')+'</span></span>';
  }
  function rowHTML(v, example){
    var p=v.p, sub=[], tags=miniTags(p);
    sub.push(v.d!=null ? fmtDist(v.d) + " " + capA(dirName(v.b)) : "Sense ubicació");
    sub.push(v.st.global!=null ? "★ " + dec(v.st.global) + " (" + v.st.count + ")" : "Sense valoracions");
    if(p.priv) sub.unshift(p.priv === 1 ? "Pati d'escola" : "Accés privat");
    if(p.area) sub.push(p.area >= 1000 ? dec(p.area/10000) + " ha" : p.area + " m²");
    return '<button class="park-row k-'+v.now.kind+'" type="button" '+(example?'disabled aria-disabled="true"':'data-open="'+esc(p.id)+'"')+'>' +
      '<span class="pr-main">' +
      '<span class="pr-name">'+(!example && isFav(p.id) ? '<span class="pr-fav" title="Preferit">'+icon("estrela")+'</span>' : '')+esc(p.name)+(example?'<span class="example-tag">Exemple</span>':'')+'</span>' +
      '<span class="pr-sub">'+esc(sub.join(" · "))+'</span>' +
      (v.now.short ? '<span class="pr-now"><i class="pr-dot"></i>'+esc(v.now.short)+'</span>' : '') +
      (tags ? '<span class="pr-tags">'+tags+'</span>' : '') +
      '</span>'+gauge(v)+'</button>';
  }

  function exampleView(ctx){
    var p = cleanPark("exemple", {name:"Parc de la plaça (exemple)", lat:S.loc.lat+0.003, lon:S.loc.lon+0.002, ombra:"molta", feat:{font:true, bancs:true, tancat:true}, edats:["0-3","3-6"]});
    var v = view(p, ctx); v.st = {count:4, global:4.3, ombra:4.5, neteja:3.8, jocs:4.4, list:[]}; return v;
  }

  function renderReco(ctx){
    var box = $("#recoList");
    if(S.mode === "loading" && !S.parks.length){ box.innerHTML = '<div class="empty">Carregant els parcs…</div>'; return; }
    if(!S.parks.length){
      box.innerHTML = rowHTML(exampleView(ctx), true) + '<div class="empty"><span>Encara no hi ha cap parc. Així es veurà quan n\'afegiu: estat ara, distància i valoració.</span><button class="btn primary" type="button" data-add>Afig el primer parc</button></div>';
      return;
    }
    var all = getViews(ctx).filter(function(v){ return !v.p.priv; });
    var near = all.filter(function(v){ return v.d != null && v.d <= 2500; });
    var vs = (near.length >= 3 ? near : all.slice()).sort(function(a,b){ return b.score-a.score; }).slice(0,3);
    box.innerHTML = (ctx.ok && ctx.alt > 0 && ctx.cold >= .5 ? '<p class="hint">'+(ctx.temp == null ? "En aquesta època" : "Amb " + Math.round(ctx.temp) + " °C")+' van primer els parcs on toca el sol.</p>' : '') + vs.map(function(v){ return rowHTML(v); }).join("") +
      (near.length < 3 && OSM && S.loc && !S.loc.example ? '<p class="hint" style="margin:0">Hi ha pocs parcs a menys de 2,5 km. Els parcs carregats són de la ciutat de València; fora d\'ací, afegiu-los a mà.</p>' : '');
  }

  function renderFavs(ctx){
    var box = $("#favList"), blk = $("#favBlock"), ids = S.favs;
    var vs = S.parks.length ? getViews(ctx).filter(function(v){ return ids[v.p.id]; }) : [];
    blk.hidden = !vs.length;
    $("#favHint").hidden = !!vs.length || !S.parks.length || S.mode === "loading";
    if(!vs.length){ box.innerHTML = ""; return; }
    vs.sort(function(a,b){ return b.score - a.score; });
    $("#favTitle").textContent = ctx.live ? "Els vostres preferits ara" : "Els vostres preferits a eixa hora";
    var shown = vs.slice(0, 5);
    box.innerHTML = shown.map(function(v){ return rowHTML(v); }).join("") +
      (vs.length > shown.length ? '<button class="btn ghost" type="button" data-favall style="align-self:center">Mostra els '+vs.length+' preferits</button>' : '');
  }

  function renderFilters(){
    $("#filters").innerHTML = FILTERS.map(function(f){ var l = f.k === "ombraAra" && !isLive() ? "Ombra a eixa hora" : f.k === "solAra" && !isLive() ? "Sol a eixa hora" : f.label; return '<button type="button" class="chip" data-filter="'+f.k+'" aria-pressed="'+(!!S.filters[f.k])+'">'+esc(l)+'</button>'; }).join("");
    var so = document.querySelector('#sort option[value="shade"]'); if(so) so.textContent = isLive() ? "Més ombra ara" : "Més ombra a eixa hora";
    var su = document.querySelector('#sort option[value="sun"]'); if(su) su.textContent = isLive() ? "Més sol ara" : "Més sol a eixa hora";
  }

  // ---------- triar dia i hora ----------
  var W = {day:null, min:0};
  function setWhen(ms){
    S.when = ms == null ? null : Math.round(ms/600000)*600000;
    ctxCache = null; VC.key = null;
    renderFilters(); whenUI(); renderAll(); mapReq();
  }
  function whenUI(){
    var live = isLive(), d = live ? null : new Date(S.when), b = $("#whenBtn");
    b.classList.toggle("on", !live);
    $("#whenText").textContent = live ? "Ara" : (dayWord(d) ? cap(dayWord(d)) : fmtDayChip.format(d)) + " " + fmt(d);
    b.setAttribute("aria-label", live ? "Tria un altre dia o una altra hora" : "Esteu veient " + dayName(d) + " a les " + fmt(d) + ". Canvia el dia o l'hora");
    $("#planBar").hidden = live;
    $("#solTab").textContent = live ? "Sol ara" : "Sol";
    if(!live) $("#planText").textContent = cap(fmtDayLong.format(d)) + " · " + fmt(d);
  }
  function wDraftMs(){ var d = new Date(W.day); d.setHours(0, W.min, 0, 0); return d.getTime(); }
  function isoDay(d){ return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); }
  function hhmm(min){ return String(Math.floor(min/60)).padStart(2,"0") + ":" + String(min%60).padStart(2,"0"); }
  function wRender(){
    var t = new Date(); t.setHours(0,0,0,0);
    var days = []; for(var i=0;i<8;i++) days.push(addDays(t, i));
    $("#wDays").innerHTML = days.map(function(d, i){ var lab = i===0 ? "Hui" : i===1 ? "Demà" : fmtDayChip.format(d);
      return '<button type="button" class="chip" data-wday="'+d.getTime()+'" aria-pressed="'+sameDay(d, W.day)+'">'+esc(lab)+'</button>'; }).join("");
    $("#wDate").value = isoDay(W.day);
    $("#wTime").value = W.min;
    var at = new Date(wDraftMs()), c = ctxAt(at, false);
    $("#wTimeOut").textContent = fmt(at);
    $("#wDayOut").textContent = cap(fmtDayLong.format(at));
    if(!c.ok){ $("#wSun").textContent = ""; $("#wBar").innerHTML = ""; $("#wQuick").innerHTML = ""; return; }
    var st = mainStatus(c);
    $("#wSun").innerHTML = '<span class="badge '+st.k+'">'+esc(st.badge)+'</span><span class="muted">' + (c.alt > 0 ? "Sol a " + Math.round(c.alt) + "° " + capA(dirName(c.az)) : "Sense sol") + '</span>';
    var segs = segments(c.samples, c.thr);
    $("#wBar").innerHTML = '<div class="win-label"><span class="muted">Parcs sense ombra</span><span class="mono" style="font-size:.8rem">'+goodText(segs)+'</span></div>' + dayBar(segs, c);
    var q = [["Matí", 630], ["Migdia", 810], ["Vesprada", 1050]], gh = c.times.goldenHour;
    if(gh instanceof Date && !isNaN(gh)) q.push(["Hora daurada", Math.round((gh.getHours()*60 + gh.getMinutes())/10)*10]);
    $("#wQuick").innerHTML = q.filter(function(x){ return x[1] >= 300 && x[1] <= 1380; }).map(function(x){
      return '<button type="button" class="chip" data-wmin="'+x[1]+'" aria-pressed="'+(W.min===x[1])+'">'+esc(x[0])+' <span class="mono">'+hhmm(x[1])+'</span></button>'; }).join("");
  }
  function openWhen(){
    var base = S.when == null ? new Date(Date.now() + 9*60000) : new Date(S.when);
    W.day = new Date(base); W.day.setHours(0,0,0,0);
    W.min = Math.max(300, Math.min(1380, Math.floor((base.getHours()*60 + base.getMinutes())/10)*10));
    $("#wDate").min = isoDay(new Date()); $("#wDate").max = isoDay(addDays(new Date(), 366));
    $("#wNow").hidden = isLive();
    wRender(); showSheet($("#whenSheet"));
  }


  function renderList(ctx){
    var box=$("#parkList");
    $("#dataMode").textContent = S.mode==="shared" ? "Dades compartides" : S.mode==="local" ? "Només en aquest dispositiu" : "";
    if(S.mode==="loading" && !S.parks.length){ box.innerHTML='<div class="empty">Carregant els parcs…</div>'; $("#countLabel").textContent=""; return; }
    var q = fold(S.q.trim());
    var vs = getViews(ctx).filter(function(v){
      if(q && v.p.key.indexOf(q) < 0) return false;
      return FILTERS.every(function(f){ return !S.filters[f.k] || f.test(v); });
    });
    var sorters = {
      reco:function(a,b){ return b.score-a.score; },
      dist:function(a,b){ return (a.d==null?1e12:a.d) - (b.d==null?1e12:b.d); },
      rating:function(a,b){ return (b.st.global||0) - (a.st.global||0) || b.st.count - a.st.count || b.score - a.score; },
      clean:function(a,b){ return (b.st.neteja||0) - (a.st.neteja||0) || b.score - a.score; },
      sun:function(a,b){ return (a.now.f==null?2:a.now.f) - (b.now.f==null?2:b.now.f) || ((a.d==null?1e12:a.d)-(b.d==null?1e12:b.d)); },
      shade:function(a,b){ return (b.now.f==null?-1:b.now.f) - (a.now.f==null?-1:a.now.f) || ((a.d==null?1e12:a.d)-(b.d==null?1e12:b.d)); }
    };
    vs.sort(sorters[S.sort] || sorters.reco);
    $("#countLabel").textContent = vs.length + (vs.length===1 ? " parc" : " parcs");
    if(!S.parks.length){ box.innerHTML = '<div class="empty"><span>Encara no hi ha parcs. Afegiu el primer i compartiu què té.</span><button class="btn primary" type="button" data-add>Afig un parc</button></div>'; return; }
    if(!vs.length){ box.innerHTML = '<div class="empty">' + (S.filters.fav && !favCount() ? "Encara no teniu preferits. Obriu la fitxa d'un parc i toqueu l'estrela." : "Cap parc compleix aquests filtres.") + '</div>'; return; }
    var shown = vs.slice(0, S.limit);
    box.innerHTML = shown.map(function(v){ return rowHTML(v); }).join("") +
      (vs.length > shown.length ? '<button class="btn ghost" type="button" data-more style="align-self:center">Mostra\'n més (queden ' + (vs.length - shown.length) + ')</button>' : '');
  }

  function renderImport(){
    var box=$("#importBox"), old = LS.get("solparc_parks_v1");
    var pending = Array.isArray(old) ? old.filter(function(p){ return p && !p.example && p.name; }) : [];
    if(!pending.length || LS.get("solparc.imported") || S.mode==="loading" || !canWrite()){ box.hidden=true; return; }
    box.hidden=false;
    box.innerHTML = '<div class="notice">Tens '+pending.length+(pending.length===1?' parc guardat':' parcs guardats')+' de la versió anterior en aquest dispositiu.<br><button class="btn ghost" type="button" id="importBtn">Importa\'ls</button></div>';
  }

  function renderHeader(ctx){
    $("#dateLabel").textContent = cap(df.format(ctx.now)) + (ctx.live ? "" : " · " + fmt(ctx.now));
    $("#locText").textContent = S.loc.example ? "València (exemple)" : S.loc.label ? S.loc.label : (Math.abs(S.loc.lat).toFixed(3) + "° " + (S.loc.lat>=0?"N":"S") + ", " + Math.abs(S.loc.lon).toFixed(3) + "° " + (S.loc.lon>=0?"E":"O"));
    $("#mapLink").href = "https://www.google.com/maps/search/parque+infantil/@" + S.loc.lat.toFixed(5) + "," + S.loc.lon.toFixed(5) + ",15z";
  }

  var renderQueued = false, staleWhileHidden = false;
  function requestRender(){ if(renderQueued) return; renderQueued = true; setTimeout(function(){ renderQueued = false; renderAll(); }, 30); }
  function renderAll(){
    wxLoad();
    var ctx = ctxNow();
    renderHeader(ctx);
    if(S.tab === "sol"){
    if(ctx.ok){
      var st = mainStatus(ctx);
      var badge=$("#statusBadge"); badge.className="badge "+st.k; badge.textContent=st.badge;
      $("#hero").className = "hero st-" + st.k;
      $("#statusTitle").textContent = st.t; $("#statusText").textContent = st.d;
      renderSky(ctx); renderFacts(ctx); renderWindows(ctx); renderWx(ctx);
      $("#sunTitle").textContent = "El sol " + dayOf(ctx.now);
      $("#winTitle").textContent = "Millors hores " + dayOf(ctx.now);
      $("#recoTitle").textContent = ctx.live ? "Recomanats ara" : "Recomanats a eixa hora";
    } else {
      $("#statusTitle").textContent = "No s'ha pogut calcular el sol";
      $("#statusText").textContent = "La llibreria de càlcul solar no s'ha carregat. Torna a obrir la pàgina.";
    }
    renderFavs(ctx);
    renderReco(ctx);
    $("#locHint").hidden = !S.loc.example;
    }
    if(S.tab === "parcs"){ renderList(ctx); renderImport(); }
    if(S.tab === "mapa" && MAP.inited){ mapRefreshViews(ctx); mapReq(); }
    if(S.openId && $("#detailSheet").open){ renderDetailInfo(); if(rateKey() !== rateShown && !rateDirty) renderRateForm(); }
  }

  // ---------- detail ----------
  function canWrite(){ return S.mode==="local" || (S.mode==="shared" && S.canWrite); }
  function myKey(){ return S.mode==="local" ? "local" : S.myId; }
  function canRate(){ return S.mode==="local" || (S.mode==="shared" && S.myId && S.canWrite); }

  async function fillNames(root){
    var els = Array.prototype.slice.call(root.querySelectorAll("[data-uid]"));
    if(!els.length) return;
    if(!userNs || S.mode==="local"){ els.forEach(function(el){ el.textContent = el.getAttribute("data-uid")===myKey() ? "Tu" : "Una família"; }); return; }
    var ids = Array.from(new Set(els.map(function(e){ return e.getAttribute("data-uid"); })));
    var ps = await userNs.profiles(ids);
    els.forEach(function(el){ var pr = ps[el.getAttribute("data-uid")]; el.textContent = pr && pr.isMe ? "Tu" : ((pr && pr.name) || "Una família"); });
  }

  function shadeChart(p, st, ctx){
    var t0 = ctx.times.sunrise, t1 = ctx.times.sunset;
    if(!(t0 instanceof Date) || isNaN(t0) || !(t1 instanceof Date) || isNaN(t1)) return "";
    var W=340, H=96, top=8, base=74, pts=[], step=1800000;
    for(var t=Math.ceil(t0.getTime()/step)*step; t<=t1.getTime(); t+=step){ var f=shadeAt(p, st, t, ctx.M); if(f!=null) pts.push({t:t, f:f}); }
    if(pts.length < 2) return "";
    var bw = W/pts.length, o=[];
    pts.forEach(function(q,i){
      var x=i*bw, hh=(base-top)*q.f;
      o.push('<rect x="'+(x+1).toFixed(1)+'" y="'+top+'" width="'+(bw-2).toFixed(1)+'" height="'+(base-top)+'" rx="2" fill="var(--sun)" fill-opacity=".28"/>');
      o.push('<rect x="'+(x+1).toFixed(1)+'" y="'+(base-hh).toFixed(1)+'" width="'+(bw-2).toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2" fill="var(--shade)"/>');
    });
    var now = ctx.now.getTime();
    if(now >= pts[0].t && now <= pts[pts.length-1].t + step){
      var nx = ((now - pts[0].t)/step)*bw + bw/2;
      o.push('<line x1="'+nx.toFixed(1)+'" y1="2" x2="'+nx.toFixed(1)+'" y2="'+(base+4)+'" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 3"/>');
    }
    pts.forEach(function(q,i){ var d=new Date(q.t); if(d.getMinutes()===0 && d.getHours()%3===0) o.push('<text x="'+Math.min(W-1, i*bw+bw/2).toFixed(1)+'" y="'+(base+16)+'" text-anchor="'+(i*bw+bw/2 > W-12 ? "end" : "middle")+'" font-size="9" fill="var(--ink-soft)" font-family="IBM Plex Mono, monospace">'+d.getHours()+'h</text>'); });
    var avg = pts.reduce(function(a,q){ return a+q.f; },0)/pts.length;
    return '<section>' + h3i("Ombra al llarg del dia", "iShade") +
      '<svg viewBox="0 0 '+W+' '+H+'" class="sky" role="img" aria-label="Percentatge de la zona de jocs a l\'ombra cada mitja hora, '+esc(dayName(ctx.now))+'. Mitjana: '+Math.round(avg*100)+'%">'+o.join("")+'</svg>' +
      '<div class="legend" style="margin-top:0"><span><i style="background:var(--shade)"></i>Part a l\'ombra</span><span><i style="background:color-mix(in srgb,var(--sun) 40%,transparent)"></i>Part al sol</span><span>Mitjana '+esc(dayOf(ctx.now))+': '+Math.round(avg*100)+'%</span></div>' +
      infoBody("iShade", 'Estimació feta amb l\'altura real dels edificis i els arbres, mesurada amb LiDAR (ICV, vol de 2015), i la posició del sol. Els arbres i edificis posteriors al vol s\'afigen des d\'OpenStreetMap. Els arbres han crescut des de llavors i els tendals menuts no hi compten'+(st.ombra!=null?'; també té en compte com valoren l\'ombra les famílies':'')+'.') + '</section>';
  }

  // ---------- enllaços a OpenStreetMap ----------
  var OSM_WEB = "https://www.openstreetmap.org/";
  function osmRef(id){ var m = /^osm-(node|way|relation)-(\d+)$/.exec(String(id || "")); return m ? {type:m[1], id:m[2]} : null; }
  function osmNoteUrl(lat, lon, z){ return OSM_WEB + "note/new#map=" + (z || 19) + "/" + lat.toFixed(5) + "/" + lon.toFixed(5); }
  function osmNoteLink(lat, lon, label){ return '<a class="tip-osm" target="_blank" rel="noopener" href="'+osmNoteUrl(lat, lon)+'">'+esc(label || "Corregiu-ho a OpenStreetMap")+' ↗</a>'; }
  function osmSection(p){
    if(p.lat == null) return "";
    var r = osmRef(p.id), links = [];
    if(r){
      links.push('<a class="btn ghost" target="_blank" rel="noopener" href="'+OSM_WEB+r.type+'/'+r.id+'">Mireu-ne les dades</a>');
      links.push('<a class="btn ghost" target="_blank" rel="noopener" href="'+osmNoteUrl(p.lat, p.lon)+'">Deixeu una nota</a>');
      links.push('<a class="btn ghost" target="_blank" rel="noopener" href="'+OSM_WEB+'edit?'+r.type+'='+r.id+'">Editeu-la</a>');
    } else links.push('<a class="btn ghost" target="_blank" rel="noopener" href="'+osmNoteUrl(p.lat, p.lon)+'">Proposeu-lo amb una nota</a>');
    return '<section>' + h3i("A OpenStreetMap", "iOsm") +
      '<p class="osm-txt">' + (r ? "Hi falta alguna cosa o està malament? Podeu dir-ho a OpenStreetMap."
        : "Aquest parc encara no està a OpenStreetMap. Podeu proposar-lo perquè hi aparega.") + '</p>' +
      '<div class="osm-links">' + links.join("") + '</div>' +
      infoBody("iOsm", (r ? "Les dades d'aquesta zona de jocs (nom, jocs, tanca, fonts, bancs, arbres…) vénen d'OpenStreetMap, el mapa lliure que fem entre tots. " : "Aquest parc l'ha afegit una família a SolParc. ") +
        'La nota és el més fàcil: s\'obri el mapa en aquest punt i només cal explicar què falta, i algú de la comunitat ho corregeix.' + (r ? " Per a editar directament cal un compte d'OpenStreetMap." : "") + ' Els canvis arriben a SolParc quan s\'actualitzen les dades de l\'app.') + '</section>';
  }

  function amenSection(nr){
    function row(a, d, ic, title, sub, none){
      if(!a || d > AMEN_FAR) return '<div class="amen-row off">'+icon(ic)+'<span class="amen-txt"><b>'+none+'</b></span></div>';
      return '<button type="button" class="amen-row k-'+a.k+'" data-amen="'+a.k+'" data-ai="'+a.i+'">'+icon(ic)+'<span class="amen-txt"><b>'+title+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span><span class="amen-d mono">'+esc(fmtDist(d))+'</span></button>';
    }
    var w = nr.w, wsub = w ? cap(wcBits(w).join(", ")) : "";
    if(w && wcHours(w)) wsub += (wsub ? " · " : "") + wcHours(w);
    return '<section>' + h3i("Aigua i lavabos a prop", "iAmen") + '<div class="amen-list">' +
      row(nr.f, nr.fd, "font", "Font d'aigua potable", "", "Cap font pública a menys d'1,5 km") +
      row(w, nr.wd, "lavabos", "Lavabo públic", wsub, "Cap lavabo públic a menys d'1,5 km") +
      '</div>' + infoBody("iAmen", "Són la font i el lavabo més pròxims segons OpenStreetMap, amb la distància en línia recta. Toqueu-ne un per a veure'l al mapa.") + '</section>';
  }

  function renderDetailInfo(){
    var p = S.parks.filter(function(x){ return x.id===S.openId; })[0];
    if(!p){ $("#detailSheet").close(); toast("Aquest parc ja no existeix."); return; }
    var ctx = ctxNow(), v = viewOf(p, ctx), st = v.st;
    $("#dTitle").textContent = p.name;
    favBtn();
    $("#dSub").innerHTML = (v.d!=null ? esc(fmtDist(v.d) + " " + capA(dirName(v.b))) : "Sense ubicació") +
      (p.area ? " · " + esc(p.area >= 1000 ? dec(p.area/10000) + " ha" : p.area + " m²") : "") +
      (p.createdBy ? ' · ' + (p.osm ? 'fitxa completada per' : 'afegit per') + ' <span data-uid="'+esc(p.createdBy)+'">…</span>' : (p.osm ? " · dades d'OpenStreetMap" : "")) + (p.autoName ? ' ' + infoBtn("iName", "D&#39;on ix el nom") : '');
    var h = [];
    var hadMini = $("#detailSheet").open && !!document.getElementById("dMap");
    if(p.xy) h.push('<div class="mini-map"><canvas id="dMap" role="img" aria-label="Mapa del voltant de '+esc(p.name)+'"></canvas><button class="btn ghost mini-open" type="button" data-mapfocus="'+esc(p.id)+'">Obri al mapa</button></div>');
    if(p.priv) h.push('<p class="notice" style="margin:0">'+(p.priv === 1 ? "Està dins d'un recinte escolar segons OpenStreetMap. Pot ser que només puga entrar l'alumnat: comproveu-ho abans d'anar-hi." : "Segons OpenStreetMap és d'accés privat.")+' Per això no ix entre els recomanats.</p>');
    if(p.osm && !p.prof) h.push('<p class="notice" style="margin:0">L’ombra d’aquesta zona de jocs encara no està calculada amb els arbres i edificis. De moment es compta com a ombra parcial, i les valoracions de les famílies l’afinen.</p>');
    if(p.autoName) h.push(infoBody("iName", "Aquesta zona de jocs no té nom oficial: porta el nom de l’edifici que té al costat, de la plaça on està o del carrer més pròxim. Si sabeu com es diu, editeu la fitxa."));
    if(ctx.ok){
      h.push('<div class="now-box k-'+v.now.kind+'">'+icon(v.now.kind==="hot"||v.now.cold&&v.now.kind==="good"?"sol":"ombra",' style="width:20px;height:20px"')+'<span>'+esc(v.now.text)+'</span></div>');
      var segs = segsOf(v, ctx);
      h.push('<section><h3>Hores bones '+esc(dayOf(ctx.now))+' en aquest parc</h3><div class="win-label"><span class="muted">'+(p.prof ? (ctx.cold >= .5 ? "Hores amb una part al sol" : "Segons l'ombra calculada hora a hora") : "Segons la seua ombra")+'</span><span class="mono" style="font-size:.8rem">'+goodText(segs)+'</span></div>'+dayBar(segs, ctx)+'</section>');
      if(p.prof) h.push(shadeChart(p, st, ctx));
    }
    var feats = ['<span class="feat">'+icon(p.ombra==="poca"?"sol":"ombra")+esc(SHADE[p.ombra].label)+(p.prof ? " a l'estiu" : "")+'</span>'];
    if(p.terra) feats.push('<span class="feat">'+esc(GROUND[p.terra])+'</span>');
    AGES.forEach(function(a){ if(p.edats.indexOf(a.k)>=0) feats.push('<span class="feat">'+a.label+'</span>'); });
    var missing = [], nr = nearOf(p);
    FEATS.forEach(function(f){
      if(feat(p,f.k)) feats.push('<span class="feat">'+icon(f.k)+esc(f.label)+'</span>');
      else if(!(nr && ((f.k === "font" && nr.fd <= FONT_NEAR) || (f.k === "lavabos" && nr.wd <= WC_NEAR)))) missing.push(f.n);
    });
    var known = !p.osm || p.edited;
    var gap = !missing.length ? "" : known ? "Sense " + missing.join(", ") + "."
      : "Encara no se sap si té " + missing.slice(0,-1).join(", ") + (missing.length > 1 ? " o " : "") + missing[missing.length-1] + ". Si hi aneu, completeu la fitxa.";
    h.push('<section><h3>Què hi ha</h3><div class="feat-grid">'+feats.join("")+'</div>'+(gap?'<span class="hint">'+esc(gap)+'</span>':'')+(p.nota?'<p class="note-text">'+esc(p.nota)+'</p>':'')+'</section>');
    var jk = JOCS.filter(function(j){ return p.jocs[j.k]; });
    h.push('<section>' + h3i("Jocs", "iJocs") +
      (jk.length ? '<div class="feat-grid">' + jk.map(function(j){ var n = p.jocs[j.k]; return '<span class="feat joc">'+icon(j.k)+esc(j.label)+(n > 1 ? ' <b>×'+n+'</b>' : '')+'</span>'; }).join("") + '</div>'
        : '<p class="muted" style="margin:0">Encara no se sap quins jocs hi ha.' + (canWrite() ? ' <button type="button" class="link" id="dJocs">Marqueu-los en deu segons</button>' : '') + '</p>') +
      (jk.length && !p.jocsFam && canWrite() ? '<button type="button" class="link" id="dJocs" style="align-self:flex-start">Hi falta algun joc? Marqueu-lo</button>' : '') +
      infoBody("iJocs", jk.length ? (p.jocsFam ? "Jocs marcats per les famílies a la fitxa." : "Jocs dibuixats a OpenStreetMap dins d'aquesta zona. Pot ser que n'hi haja més: editeu la fitxa per a completar-los.")
        : "OpenStreetMap encara no té dibuixats els jocs d'aquesta zona. Si hi aneu, marqueu-los a la fitxa i els veuran les altres famílies.") + '</section>');
    if(nr) h.push(amenSection(nr));
    var sc = '<section><h3>Valoracions de les famílies</h3>';
    if(!st.count) sc += '<p class="muted" style="margin:0">Encara no té valoracions. Sigues el primer!</p>';
    else {
      sc += CRITERIA.map(function(c){ var a=st[c.k]; return '<div class="score-row"><span>'+c.label+'</span><div class="meter '+c.k+'"><span style="width:'+(a?((a/5)*100).toFixed(0):0)+'%"></span></div><span class="mono">'+(a?dec(a):"–")+'</span></div>'; }).join("");
      sc += '<span class="hint">'+st.count+(st.count===1?' valoració':' valoracions')+(st.lastClean?' · neteja valorada per última vegada '+ago(st.lastClean):'')+'</span>';
    }
    h.push(sc + '</section>');
    $("#dInfo").innerHTML = h.join("");
    if(p.xy){ if(hadMini) drawMini(p); else requestAnimationFrame(function(){ drawMini(p); }); }

    var withText = st.list.filter(function(x){ return x.r.text; });
    $("#dComments").innerHTML = withText.length ? '<section><h3>Comentaris</h3><div style="display:flex;flex-direction:column;gap:10px">' + withText.map(function(x){
      var stars = CRITERIA.filter(function(c){ return isNum(x.r[c.k]); }).map(function(c){ return c.label+" "+x.r[c.k]+"★"; }).join(" · ");
      return '<div class="review"><div class="review-head"><b data-uid="'+esc(x.uid)+'">…</b><span>'+ago(x.r.updatedAt)+'</span></div><div class="review-stars">'+esc(stars)+'</div><p>'+esc(x.r.text)+'</p></div>';
    }).join("") + '</div></section>' : "";

    var acts = [];
    if(p.xy){ acts.push('<button class="btn primary" type="button" data-mapfocus="'+esc(p.id)+'">Mostra al mapa</button>'); acts.push('<a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination='+p.lat+','+p.lon+'">'+icon("pin")+'Com arribar-hi</a>'); }
    if(canWrite()) acts.push('<button class="btn ghost" type="button" id="dEdit">Edita la fitxa</button>');
    var mineOrOwner = S.mode==="local" || S.isOwner || (S.myId && p.createdBy===S.myId);
    if(p.osm){ if(p.edited && mineOrOwner) acts.push('<button class="btn danger" type="button" id="dDel">Torna a les dades originals</button>'); }
    else if(mineOrOwner) acts.push('<button class="btn danger" type="button" id="dDel">Elimina</button>');
    $("#dOsm").innerHTML = osmSection(p);
    $("#dActions").innerHTML = acts.join("");
    fillNames($("#detailSheet"));
  }

  var rateDraft = null, rateDirty = false, rateShown = "";
  function rateKey(){ var mine = (S.reviews[myKey()]||{})[S.openId]; return [S.openId, S.mode, S.revReady, canRate(), mine ? mine.updatedAt : ""].join("|"); }
  function renderRateForm(){
    var box=$("#dRate");
    rateDirty = false; rateShown = rateKey();
    if(S.mode==="loading" || (S.mode==="shared" && !S.revReady && S.myId)){ box.innerHTML = '<p class="muted" style="margin:0">Carregant les valoracions…</p>'; return; }
    if(!canRate()){
      box.innerHTML = '<p class="muted" style="margin:0">' + (S.mode==="shared" && !S.myId ? "Inicia sessió a claude.ai per a valorar parcs." : "Amb el teu accés només pots consultar. Demana a qui t'ha compartit l'app que et convide com a col·laborador per a poder valorar.") + '</p>';
      return;
    }
    var mine = (S.reviews[myKey()]||{})[S.openId];
    rateDraft = {ombra:mine&&mine.ombra||0, neteja:mine&&mine.neteja||0, jocs:mine&&mine.jocs||0};
    box.innerHTML = '<div style="display:flex;flex-direction:column;gap:8px">' + CRITERIA.map(function(c){
      return '<div class="rate-row"><span>'+c.label+'</span><div class="stars" role="radiogroup" aria-label="'+c.label+'" data-crit="'+c.k+'">' +
        [1,2,3,4,5].map(function(n){ return '<button type="button" role="radio" data-n="'+n+'" aria-label="'+n+' de 5" aria-checked="'+(rateDraft[c.k]===n)+'" class="'+(n<=rateDraft[c.k]?'on':'')+'">★</button>'; }).join("") + '</div></div>';
    }).join("") + '<textarea id="rateText" rows="2" maxlength="280" placeholder="Comentari (opcional): com estava hui, què caldria millorar…"></textarea>' +
      '<div class="actions"><button class="btn sun" type="button" id="rateSave">'+(mine?"Actualitza":"Guarda")+' la valoració</button>'+(mine?'<button class="btn ghost" type="button" id="rateDel">Esborra-la</button>':'')+'</div></div>';
    $("#rateText").value = mine && mine.text ? mine.text : "";
    $("#rateText").addEventListener("input", function(){ rateDirty = true; });
  }

  function openPark(id){
    if(id !== S.openId) ["iShade","iJocs","iAmen","iOsm","iName"].forEach(function(k){ INFO[k] = false; });
    S.openId = id;
    renderDetailInfo(); renderRateForm();
    var d=$("#detailSheet"); showSheet(d);
    d.scrollTop = 0;
  }

  // ---------- data layer ----------
  function handleWriteErr(e){
    var code = e && e.code;
    if(e && e.msg) toast(e.msg);   // missatges de solparc-supabase.js (GitHub)
    else if(code==="invalid_argument" || code==="revoked" || code==="not_granted"){ S.canWrite=false; toast("No tens permís per a guardar canvis en aquesta app compartida."); renderAll(); if($("#detailSheet").open) renderRateForm(); }
    else if(code==="quota_exceeded") toast("La base de dades està plena. Elimina parcs antics per a fer lloc.");
    else if(code==="resource_exhausted") toast("Massa canvis seguits. Espera uns segons i torna-ho a provar.");
    else toast("No s'ha pogut guardar. Comprova la connexió i torna-ho a provar.");
  }
  async function attempt(fn){ try{ await fn(); return true; }catch(e){ handleWriteErr(e); return false; } }

  function saveLocal(){ LS.set("solparc.local.parks", S.dbParks); LS.set("solparc.local.reviews", S.reviews.local || {}); }
  function putDbPark(id, body){
    var d = Object.assign({}, body, {id:id}), i = S.dbParks.findIndex(function(x){ return x.id===id; });
    if(i>=0) S.dbParks[i]=d; else S.dbParks.push(d);
    rebuildParks();
  }
  async function writePark(id, body){
    if(S.mode==="local"){ putDbPark(id, body); saveLocal(); renderAll(); return true; }
    var ok = await attempt(function(){ return db.collection("parks").doc(id).set(body); });
    if(ok){ putDbPark(id, body); renderAll(); }
    return ok;
  }
  async function deletePark(id){
    function drop(){ S.dbParks = S.dbParks.filter(function(x){ return x.id!==id; }); rebuildParks(); }
    if(S.mode==="local"){ drop(); saveLocal(); renderAll(); return true; }
    var ok = await attempt(function(){ return db.collection("parks").doc(id).delete(); });
    if(ok){ drop(); renderAll(); }
    return ok;
  }
  async function writeMyReviews(items){
    if(S.mode==="local"){ S.reviews = {local:items}; S.rver++; saveLocal(); renderAll(); return true; }
    if(!S.revReady){ toast("Encara s'estan carregant les valoracions. Torna-ho a provar d'ací a un moment."); return false; }
    var ok = await attempt(function(){ return db.doc("reviews/" + S.myId).set({items:items}); });
    if(ok){ var r = Object.assign({}, S.reviews); r[S.myId] = items; S.reviews = r; S.rver++; renderAll(); }
    return ok;
  }

  function initLocal(){
    S.mode="local";
    S.dbParks = (LS.get("solparc.local.parks")||[]).filter(function(p){ return p && typeof p.id==="string"; });
    rebuildParks();
    S.reviews = {local: LS.get("solparc.local.reviews") || {}}; S.rver++; S.revReady = true;
    requestRender();
  }
  async function initData(){
    if(!window.claude || typeof window.claude.use !== "function"){ initLocal(); return; }
    try{ db = await window.claude.use("db"); }catch(e){ db = null; }
    if(!db){ initLocal(); return; }
    try{ userNs = await window.claude.use("user"); }catch(e){ userNs = null; }
    if(userNs){
      try{
        S.myId = await userNs.id();
        S.isOwner = await userNs.isOwner();
        var c = await userNs.can("data.write"); S.canWrite = c !== false;
      }catch(e){ S.myId = S.myId || null; }
    }
    S.mode = "shared";
    db.collection("parks").onSnapshot(function(snap){
      S.dbParks = snap.docs.filter(function(d){ return d.exists; }).map(function(d){ return Object.assign({}, d.data(), {id:d.id}); });
      rebuildParks(); requestRender();
    }, function(){ toast("No s'han pogut carregar els parcs."); });
    db.collection("reviews").onSnapshot(function(snap){
      var r={}; snap.docs.forEach(function(d){ var b=d.exists && d.data(); if(b && b.items && typeof b.items==="object") r[d.id]=b.items; });
      S.reviews = r; S.rver++; S.revReady = true; requestRender();
    }, function(){ S.revReady = true; requestRender(); });
    requestRender();
  }

  // ---------- park form ----------
  function buildFormToggles(){
    $("#fAges").innerHTML = AGES.map(function(a){ return '<label><input type="checkbox" id="fAge-'+a.k+'" value="'+a.k+'">'+a.label+'</label>'; }).join("");
    $("#fJocs").innerHTML = JOCS.map(function(j){ return '<label><input type="checkbox" id="fJoc-'+j.k+'" value="'+j.k+'">'+icon(j.k)+esc(j.label)+'</label>'; }).join("");
    $("#fFeats").innerHTML = FEATS.map(function(f){ return '<label><input type="checkbox" id="fFeat-'+f.k+'" value="'+f.k+'">'+icon(f.k)+esc(f.label)+'</label>'; }).join("");
  }
  function openForm(id){
    if(S.mode==="loading"){ toast("Encara s'estan carregant les dades. Torna-ho a provar d'ací a un moment."); return; }
    if(!canWrite()){ toast(S.mode==="shared" && !S.myId ? "Inicia sessió a claude.ai per a afegir parcs." : "Amb el teu accés només pots consultar."); return; }
    var p = id ? S.parks.filter(function(x){ return x.id===id; })[0] : null;
    S.editId = p ? p.id : null; S.draftCoords = null;
    $("#fTitle").textContent = p ? "Edita la fitxa" : "Afig un parc";
    $("#fName").value = p ? p.name : "";
    $("#fCoords").value = p && isNum(p.lat) ? p.lat.toFixed(6) + ", " + p.lon.toFixed(6) : "";
    $("#fOmbra-" + (p ? p.ombra : "parcial")).checked = true;
    $("#fTerra").value = p && p.terra ? p.terra : "";
    AGES.forEach(function(a){ $("#fAge-"+a.k).checked = p ? p.edats.indexOf(a.k)>=0 : false; });
    FEATS.forEach(function(f){ $("#fFeat-"+f.k).checked = p ? feat(p,f.k) : false; });
    JOCS.forEach(function(j){ $("#fJoc-"+j.k).checked = p ? !!p.jocs[j.k] : false; });
    $("#fNota").value = p ? p.nota : "";
    if($("#detailSheet").open) $("#detailSheet").close();
    showSheet($("#formSheet"));
  }
  // ---------- mode ràpid: «Soc al parc, què hi ha?» ----------
  var Q = {id:null};
  function qChip(name, k, label, on, type){ return '<label><input type="'+(type || "checkbox")+'" name="'+name+'" value="'+k+'"'+(on ? ' checked' : '')+'>'+(ICON[k] ? icon(k) : '')+'<span>'+esc(label)+'</span></label>'; }
  function qPick(id){
    var p = S.parks.filter(function(x){ return x.id === id; })[0]; if(!p) return;
    Q.id = id;
    $("#qTitle").textContent = p.name; $("#qSub").textContent = "Toqueu tot el que hi veieu i guardeu.";
    $("#qNear").hidden = true; $("#qForm").hidden = false;
    $("#qJocs").innerHTML = JOCS.map(function(j){ return qChip("qj", j.k, j.label, p.jocs[j.k]); }).join("");
    $("#qFeats").innerHTML = FEATS.map(function(f){ return qChip("qf", f.k, f.label, feat(p, f.k)); }).join("");
    $("#qTerra").innerHTML = Object.keys(GROUND).map(function(k){ return qChip("qt", k, GROUND[k].replace(/^Terra de c/, "C").replace(/^Terra de s/, "S"), p.terra === k, "radio"); }).join("");
    $("#quickSheet").scrollTop = 0;
  }
  function qList(l, txt){
    var vs = S.parks.filter(function(p){ return p.lat != null; }).map(function(p){ return {p:p, d:haversine(l.lat, l.lon, p.lat, p.lon)}; }).sort(function(a,b){ return a.d - b.d; }).slice(0, 6);
    $("#qSub").textContent = txt;
    $("#qNear").innerHTML = '<div class="tip-parks">' + vs.map(function(v){ return '<button type="button" data-qpark="'+esc(v.p.id)+'"><span>'+esc(v.p.name)+'</span><span class="d">'+esc(fmtDist(v.d))+'</span></button>'; }).join("") + '</div>' +
      '<p class="hint">No hi és? Busqueu-lo a la pestanya Parcs i, a la seua fitxa, toqueu l\'enllaç de l\'apartat «Jocs».</p>';
  }
  function openQuick(id){
    if(S.mode === "loading"){ toast("Encara s'estan carregant les dades. Torna-ho a provar d'ací a un moment."); return; }
    if(!canWrite()){ toast(S.mode === "shared" && !S.myId ? "Inicia sessió a claude.ai per a completar fitxes." : "Amb el teu accés només pots consultar."); return; }
    Q.id = null;
    if($("#detailSheet").open) $("#detailSheet").close();
    if(id){ qPick(id); showSheet($("#quickSheet")); return; }
    $("#qTitle").textContent = "En quin parc esteu?"; $("#qForm").hidden = true; $("#qNear").hidden = false;
    var prop = S.loc.example ? "Els més pròxims al centre de València. Indiqueu on sou, dalt a la dreta, per a veure els vostres." : "Els més pròxims a la vostra ubicació guardada.";
    qList(S.loc, prop); showSheet($("#quickSheet"));
    getGps(function(l){ if(l && !Q.id && $("#quickSheet").open) qList(l, "Els més pròxims a on sou ara."); });
  }
  async function qSave(){
    var p = S.parks.filter(function(x){ return x.id === Q.id; })[0]; if(!p) return;
    function on(n){ return Array.prototype.map.call(document.querySelectorAll('#qForm input[name="'+n+'"]:checked'), function(i){ return i.value; }); }
    var jocs = on("qj"), fs = on("qf"), fo = {};
    FEATS.forEach(function(f){ fo[f.k] = fs.indexOf(f.k) >= 0; });
    var btn = $("#qSave"); btn.disabled = true;
    var ok = await writePark(p.id, {name:p.name, lat:p.lat, lon:p.lon, ombra:p.ombra, terra:on("qt")[0] || p.terra || "", edats:p.edats, feat:fo, jocs:jocs, nota:p.nota,
      createdBy:p.createdBy || myKey(), createdAt:p.createdAt || Date.now(), updatedAt:Date.now()});
    btn.disabled = false;
    if(ok){ $("#quickSheet").close(); openPark(p.id); toast("Gràcies! Fitxa actualitzada."); }
  }
  function getGps(cb){
    if(!navigator.geolocation){ cb(null, "Aquest navegador no dona la ubicació."); return; }
    navigator.geolocation.getCurrentPosition(function(pos){ cb({lat:pos.coords.latitude, lon:pos.coords.longitude}); },
      function(err){ cb(null, err && err.code===1 ? "No hi ha permís d'ubicació. Busqueu el carrer o trieu el punt al mapa." : "No s'ha pogut obtenir la ubicació del dispositiu. Busqueu el carrer o trieu el punt al mapa."); },
      {enableHighAccuracy:true, timeout:12000, maximumAge:30000});
  }

  // ---------- map & street search ----------
  var GEO = null, MAP = {inited:false, cv:null, g:null, w:0, h:0, dpr:1, cx:0, cy:0, s:0.12, placing:false, hl:null, sel:null, views:{}, need:false};
  var LAT0 = 39.47, LON0 = -0.37, KX = Math.cos(LAT0*RAD)*111320, KY = 110574;
  function toXY(lat, lon){ return [(lon-LON0)*KX, (LAT0-lat)*KY]; }
  function toLL(x, y){ return {lat: LAT0 - y/KY, lon: LON0 + x/KX}; }
  function readJson(id){ try{ var el=document.getElementById(id); return el ? JSON.parse(el.textContent) : null; }catch(e){ return null; } }
  function decPoly(s){
    var i=0, la=0, lo=0, pts=[];
    while(i < s.length){
      for(var k=0;k<2;k++){ var sh=0, r=0, b; do{ b=s.charCodeAt(i++)-63; r|=(b&31)<<sh; sh+=5; }while(b>=32); var v=(r&1)?~(r>>1):(r>>1); if(k===0) la+=v; else lo+=v; }
      pts.push(toXY(la/1e5, lo/1e5));
    }
    var p = new Float32Array(pts.length*2), b0=1e9, b1=1e9, b2=-1e9, b3=-1e9;
    pts.forEach(function(q,j){ p[j*2]=q[0]; p[j*2+1]=q[1]; if(q[0]<b0) b0=q[0]; if(q[1]<b1) b1=q[1]; if(q[0]>b2) b2=q[0]; if(q[1]>b3) b3=q[1]; });
    return {p:p, b:[b0,b1,b2,b3]};
  }
  function normTxt(s){ return String(s||"").toLowerCase().replace(/l·l/g,"ll").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[·'’`´\-\/.,()"]/g," ").replace(/\s+/g," ").trim(); }
  var STOP = {de:1, del:1, dels:1, la:1, les:1, el:1, els:1, los:1, las:1, l:1, d:1, en:1, na:1, i:1, y:1, a:1};
  var TYPE = {carrer:1, avinguda:1, placa:1, placeta:1, passeig:1, cami:1, carretera:1, passatge:1, ronda:1, travessia:1, pont:1, autovia:1, bulevard:1, jardi:1, gran:1, via:1, carrero:1, calle:1, avenida:1, plaza:1};
  var SYN = {calle:"carrer", c:"carrer", cl:"carrer", cr:"carrer", avenida:"avinguda", av:"avinguda", avda:"avinguda", avd:"avinguda", plaza:"placa", pza:"placa", pl:"placa", plz:"placa", paseo:"passeig", pg:"passeig", pso:"passeig", camino:"cami", cmo:"cami", pasaje:"passatge", ctra:"carretera", puente:"pont"};
  function nameTokens(s){ return normTxt(s).split(" ").filter(function(t){ return t && !STOP[t]; }); }
  function shortName(n){ return String(n).replace(/^Carrer (de l'|de la |del |dels |de les |de |d')/i, "").replace(/^Avinguda (de l'|de la |del |dels |de |d')?/i, "Av. ").replace(/^Plaça (de l'|de la |del |dels |de |d')?/i, "Pl. ").replace(/^Passeig (de l'|de la |del |de |d')?/i, "Pg. "); }

  var GEO_P = null, GEO_ERR = false;
  function ensureGeo(){ return GEO; }
  function loadGeo(){
    if(GEO) return Promise.resolve(GEO);
    if(GEO_P) return GEO_P;
    GEO_ERR = false;
    GEO_P = fetch("carrers.json").then(function(r){ if(!r.ok) throw new Error("http " + r.status); return r.json(); })
      .then(function(d){ buildGeo(d.streets || {names:[], ways:[]}, d.base || {polys:[], lines:[]}); return GEO; })
      .catch(function(){ GEO_P = null; GEO_ERR = true; return null; });
    return GEO_P;
  }
  // Índex espacial: cel·les de CELL metres → índexs, per a no recórrer tots els carrers en cada dibuix.
  var CELL = 400;
  function gkey(gx, gy){ return (gx + 2048)*4096 + gy + 2048; }
  function gridAdd(grid, b, i){
    for(var gx=Math.floor(b[0]/CELL); gx<=Math.floor(b[2]/CELL); gx++) for(var gy=Math.floor(b[1]/CELL); gy<=Math.floor(b[3]/CELL); gy++){
      var k = gkey(gx, gy), a = grid.get(k); if(a) a.push(i); else grid.set(k, [i]);
    }
  }
  function gridQuery(grid, stamp, qid, x0, y0, x1, y1, out){
    var B = GEO.gb, gx0 = Math.max(B[0], Math.floor(x0/CELL)), gx1 = Math.min(B[2], Math.floor(x1/CELL)), gy0 = Math.max(B[1], Math.floor(y0/CELL)), gy1 = Math.min(B[3], Math.floor(y1/CELL));
    for(var gx=gx0; gx<=gx1; gx++) for(var gy=gy0; gy<=gy1; gy++){
      var a = grid.get(gkey(gx, gy)); if(!a) continue;
      for(var i=0;i<a.length;i++){ var id = a[i]; if(stamp[id] !== qid){ stamp[id] = qid; out.push(id); } }
    }
    return out;
  }
  function buildGeo(st, bs){
    GEO = {names: st.names, ways: [], polys: [], lines: [], entries: [], gMajor: new Map(), gMinor: new Map(), gPoly: new Map(), qid: 0, gb: [1e9, 1e9, -1e9, -1e9]};
    function grow(b){ var g = GEO.gb; g[0] = Math.min(g[0], Math.floor(b[0]/CELL)); g[1] = Math.min(g[1], Math.floor(b[1]/CELL)); g[2] = Math.max(g[2], Math.floor(b[2]/CELL)); g[3] = Math.max(g[3], Math.floor(b[3]/CELL)); }
    st.ways.forEach(function(w, i){ var d = decPoly(w[2]); GEO.ways.push({c:w[0], n:w[1], p:d.p, b:d.b, rank:0}); grow(d.b); gridAdd(w[0] <= 3 ? GEO.gMajor : GEO.gMinor, d.b, i); });
    bs.polys.forEach(function(w, i){
      var d = decPoly(w[1]), p = d.p, a = 0, n = p.length;
      for(var j=0;j<n;j+=2){ var k = (j+2) % n; a += p[j]*p[k+1] - p[k]*p[j+1]; }
      if(a < 0){ for(var lo=0, hi=n-2; lo<hi; lo+=2, hi-=2){ var tx=p[lo], ty=p[lo+1]; p[lo]=p[hi]; p[lo+1]=p[hi+1]; p[hi]=tx; p[hi+1]=ty; } }   // mateix sentit per a tots: sense forats on se solapen
      GEO.polys.push({t:w[0], p:p, b:d.b}); grow(d.b); gridAdd(GEO.gPoly, d.b, i);
    });
    bs.lines.forEach(function(w){ var d = decPoly(w[1]); GEO.lines.push({t:w[0], p:d.p, b:d.b}); });
    GEO.sW = new Int32Array(GEO.ways.length); GEO.sP = new Int32Array(GEO.polys.length);
    var byName = {};
    GEO.ways.forEach(function(w, i){ if(w.n >= 0) (byName[w.n] = byName[w.n] || []).push(i); });
    Object.keys(byName).forEach(function(k){
      var clusters = [];
      byName[k].forEach(function(i){
        var b = GEO.ways[i].b, cl = {ways:[i], b:b.slice()}, rest = [];
        clusters.forEach(function(c){   // tots els trossos a menys de 300 m s'ajunten en un sol carrer
          if(cl.b[2] >= c.b[0]-300 && cl.b[0] <= c.b[2]+300 && cl.b[3] >= c.b[1]-300 && cl.b[1] <= c.b[3]+300){
            cl.ways = c.ways.concat(cl.ways); cl.b = [Math.min(cl.b[0],c.b[0]), Math.min(cl.b[1],c.b[1]), Math.max(cl.b[2],c.b[2]), Math.max(cl.b[3],c.b[3])];
          } else rest.push(c);
        });
        rest.push(cl); clusters = rest;
      });
      var name = GEO.names[k], toks = nameTokens(name);
      clusters.forEach(function(cl){ var q = nearestOn(cl.ways, (cl.b[0]+cl.b[2])/2, (cl.b[1]+cl.b[3])/2); GEO.entries.push({name:name, toks:toks, core:toks.filter(function(t){ return !TYPE[t]; }), ways:cl.ways, b:cl.b, x:q.x, y:q.y}); });
    });
    // ordre de preferència per a retolar: primer els carrers principals, i dins de cada classe els més llargs
    GEO.ways.map(function(w, i){ return i; }).filter(function(i){ return GEO.ways[i].n >= 0 && GEO.ways[i].c <= 4; })
      .sort(function(a,b){ var A=GEO.ways[a], B=GEO.ways[b]; return A.c - B.c || ((B.b[2]-B.b[0])+(B.b[3]-B.b[1])) - ((A.b[2]-A.b[0])+(A.b[3]-A.b[1])); })
      .forEach(function(i, r){ GEO.ways[i].rank = r + 1; });
    return GEO;
  }
  function segDist(px, py, ax, ay, bx, by){ var dx=bx-ax, dy=by-ay, L=dx*dx+dy*dy, t = L ? ((px-ax)*dx+(py-ay)*dy)/L : 0; t=Math.max(0,Math.min(1,t)); var x=ax+t*dx, y=ay+t*dy; return {d:Math.hypot(px-x, py-y), x:x, y:y}; }
  function nearestOn(idxs, x, y){
    var best = {d:1e12, x:x, y:y};
    idxs.forEach(function(i){ var p = GEO.ways[i].p; for(var j=0;j+3<p.length;j+=2){ var r=segDist(x,y,p[j],p[j+1],p[j+2],p[j+3]); if(r.d<best.d) best=r; } if(p.length===2){ var d=Math.hypot(p[0]-x,p[1]-y); if(d<best.d) best={d:d,x:p[0],y:p[1]}; } });
    return best;
  }
  function nearestStreetName(x, y, maxD){
    var g = ensureGeo(), best=null, bd=maxD;
    if(!g) return null;
    var qid = ++g.qid, ids = gridQuery(g.gMajor, g.sW, qid, x-maxD, y-maxD, x+maxD, y+maxD, []);
    gridQuery(g.gMinor, g.sW, qid, x-maxD, y-maxD, x+maxD, y+maxD, ids);
    ids.forEach(function(i){ var w = g.ways[i]; if(w.n<0 || x<w.b[0]-maxD || x>w.b[2]+maxD || y<w.b[1]-maxD || y>w.b[3]+maxD) return;
      var p=w.p; for(var j=0;j+3<p.length;j+=2){ var r=segDist(x,y,p[j],p[j+1],p[j+2],p[j+3]); if(r.d<bd){ bd=r.d; best=w.n; } } });
    return best==null ? null : g.names[best];
  }
  function searchStreets(q){
    var g = ensureGeo();
    if(!g) return {list:[], hasNum:false, loading:true};
    var raw = normTxt(q).split(" ").filter(function(t){ return t && !STOP[t]; });
    var hasNum = raw.some(function(t){ return /^\d+[a-z]?$/.test(t); });
    var qt = raw.filter(function(t){ return !/^\d+[a-z]?$/.test(t); }).map(function(t){ return SYN[t] || t; });
    var core = qt.filter(function(t){ return !TYPE[t]; }), types = qt.filter(function(t){ return TYPE[t]; });
    if(!core.length) core = qt;
    if(!core.length || core.join("").length < 2) return {list:[], hasNum:hasNum};
    var here = toXY(S.loc.lat, S.loc.lon), res = [];
    g.entries.forEach(function(e){
      if(!core.every(function(t){ return e.toks.some(function(n){ return n.indexOf(t)===0; }); })) return;
      var lead = e.core.length && e.core[0].indexOf(core[0])===0 ? 0 : 1;
      var typeMiss = types.filter(function(t){ return e.toks.indexOf(t) < 0; }).length;
      var d = Math.hypot(e.x-here[0], e.y-here[1]);
      res.push({e:e, d:d, s: lead*1000 + typeMiss*300 + e.name.length + d/1000*4});
    });
    res.sort(function(a,b){ return a.s-b.s; });
    return {list:res.slice(0,8), hasNum:hasNum};
  }
  function bindStreetSearch(input, box, onPick){
    var last = null, timer = null;
    function render(){
      var q = input.value.trim();
      if(q.length < 2){ box.innerHTML = ""; last = null; return; }
      var r = searchStreets(q); last = r;
      if(r.loading){ box.innerHTML = '<div class="none">' + (GEO_ERR ? 'No s’han pogut carregar els carrers. Comproveu la connexió i torneu-ho a provar.' : 'Carregant els carrers…') + '</div>'; loadGeo().then(function(g){ if(g && input.value.trim() === q) render(); else if(!g) box.innerHTML = '<div class="none">No s’han pogut carregar els carrers. Comproveu la connexió i torneu-ho a provar.</div>'; }); return; }
      box.innerHTML = r.list.length ? r.list.map(function(x,i){ return '<button type="button" role="option" data-i="'+i+'"><span>'+esc(x.e.name)+'</span><span class="d">'+fmtDist(x.d)+'</span></button>'; }).join("")
        : '<div class="none">Cap carrer de València coincideix. Escriviu el nom d’un carrer (no d’un barri), sense «carrer» ni el número.</div>';
    }
    input.addEventListener("focus", function(){ loadGeo(); });
    input.addEventListener("input", function(){ clearTimeout(timer); timer = setTimeout(render, 120); });
    input.addEventListener("keydown", function(e){ if(e.key==="Enter"){ e.preventDefault(); render(); if(last && last.list[0]) pick(0); } if(e.key==="Escape"){ box.innerHTML=""; } });
    box.addEventListener("click", function(e){ var b = e.target.closest("button[data-i]"); if(b) pick(+b.getAttribute("data-i")); });
    function pick(i){ var x = last && last.list[i]; if(!x) return; input.value = x.e.name; box.innerHTML = ""; input.blur(); onPick(x.e, last.hasNum); }
  }

  function pickStreet(e, hasNum){
    var ll = toLL(e.x, e.y);
    setLoc({lat:ll.lat, lon:ll.lon, label:e.name});
    setTab("mapa");
    MAP.hl = e;
    var bw = e.b[2]-e.b[0], bh = e.b[3]-e.b[1];
    MAP.s = Math.max(0.25, Math.min(2.2, Math.min(MAP.w/(bw+160), MAP.h/(bh+160))));
    MAP.cx = e.x; MAP.cy = e.y; MAP.sel = null;
    setPlacing(true, '<strong>Ubicació: ' + esc(e.name) + '.</strong> ' + (hasNum ? 'Toqueu el mapa on cau el número per a afinar el punt.' : 'Si voleu, toqueu el mapa per a marcar el punt exacte.'));
    mapReq();
  }

  function mapInit(){
    if(MAP.inited) return;
    MAP.inited = true;
    loadGeo().then(function(){ mapReq(); });
    MAP.cv = $("#map"); MAP.g = MAP.cv.getContext("2d");
    var c = toXY(S.loc.lat, S.loc.lon); MAP.cx = c[0]; MAP.cy = c[1]; MAP.s = S.loc.example ? 0.12 : 0.35;
    if(window.ResizeObserver) new ResizeObserver(function(){ mapResize(); }).observe($("#mapWrap"));
    else window.addEventListener("resize", mapResize);
    var cv = MAP.cv, ptrs = {}, gest = null, lastTap = 0, lastXY = [0,0];
    function pos(e){ var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function list(){ return Object.keys(ptrs).map(function(k){ return ptrs[k]; }); }
    function startGesture(){
      var ps = list();
      if(ps.length === 1) gest = {t:"pan", x:ps[0][0], y:ps[0][1], cx:MAP.cx, cy:MAP.cy, moved:false, at:Date.now()};
      else if(ps.length >= 2){ var a=ps[0], b=ps[1], mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2;
        gest = {t:"pinch", d0:Math.max(10, Math.hypot(a[0]-b[0], a[1]-b[1])), s0:MAP.s, wx:MAP.cx+(mx-MAP.w/2)/MAP.s, wy:MAP.cy+(my-MAP.h/2)/MAP.s, moved:true}; }
      else gest = null;
      if(MAP.busy && (!gest || gest.t !== "pinch")){ MAP.busy = false; mapReq(); }   // en acabar el pessic, redibuixa nítid
    }
    cv.addEventListener("pointerdown", function(e){ try{ cv.setPointerCapture(e.pointerId); }catch(_){} ptrs[e.pointerId] = pos(e); startGesture(); });
    cv.addEventListener("pointermove", function(e){
      if(!ptrs[e.pointerId] || !gest) return;
      ptrs[e.pointerId] = pos(e); var ps = list();
      if(gest.t === "pan" && ps.length === 1){ var dx = ps[0][0]-gest.x, dy = ps[0][1]-gest.y; if(Math.abs(dx)+Math.abs(dy) > 6) gest.moved = true; if(gest.moved){ MAP.cx = gest.cx - dx/MAP.s; MAP.cy = gest.cy - dy/MAP.s; mapReq(); } }
      else if(gest.t === "pinch" && ps.length >= 2){ var a=ps[0], b=ps[1], d=Math.hypot(a[0]-b[0], a[1]-b[1]), mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2;
        MAP.busy = true; MAP.s = Math.max(0.02, Math.min(6, gest.s0*d/gest.d0)); MAP.cx = gest.wx - (mx-MAP.w/2)/MAP.s; MAP.cy = gest.wy - (my-MAP.h/2)/MAP.s; mapReq(); }
    });
    function up(e){
      var g = gest, p = ptrs[e.pointerId]; delete ptrs[e.pointerId];
      if(g && g.t === "pan" && !g.moved && p && e.type === "pointerup" && Date.now()-g.at < 600){
        var now = Date.now();
        if(now - lastTap < 320 && Math.hypot(p[0]-lastXY[0], p[1]-lastXY[1]) < 30 && !MAP.placing){ zoomAt(p[0], p[1], 2); lastTap = 0; }
        else { lastTap = now; lastXY = p; mapTap(p[0], p[1]); }
      }
      startGesture();
    }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    var wheelTimer = null;
    cv.addEventListener("wheel", function(e){
      e.preventDefault(); var p = pos(e);
      MAP.busy = true; clearTimeout(wheelTimer); wheelTimer = setTimeout(function(){ MAP.busy = false; mapReq(); }, 160);
      zoomAt(p[0], p[1], Math.exp(-e.deltaY*0.0016));
    }, {passive:false});
    cv.addEventListener("keydown", function(e){
      var step = 80/MAP.s, k = e.key;
      if(k === "ArrowLeft") MAP.cx -= step; else if(k === "ArrowRight") MAP.cx += step; else if(k === "ArrowUp") MAP.cy -= step; else if(k === "ArrowDown") MAP.cy += step;
      else if(k === "+" || k === "=") { zoomAt(MAP.w/2, MAP.h/2, 1.5); e.preventDefault(); return; }
      else if(k === "-") { zoomAt(MAP.w/2, MAP.h/2, 1/1.5); e.preventDefault(); return; }
      else return;
      e.preventDefault(); mapReq();
    });
    $("#zIn").addEventListener("click", function(){ zoomAt(MAP.w/2, MAP.h/2, 1.8); });
    $("#zOut").addEventListener("click", function(){ zoomAt(MAP.w/2, MAP.h/2, 1/1.8); });
    $("#zMe").addEventListener("click", function(){ var c = toXY(S.loc.lat, S.loc.lon); MAP.cx = c[0]; MAP.cy = c[1]; if(MAP.s < 0.3) MAP.s = 0.45; mapReq(); });
    $("#placeBtn").addEventListener("click", function(){ setPlacing(!MAP.placing); });
    function libBtn(){ var b = $("#zLib"); b.setAttribute("aria-pressed", String(MAP.showLib)); b.setAttribute("aria-label", MAP.showLib ? "Amaga les biblioteques públiques" : "Mostra les biblioteques públiques"); }
    libBtn();
    function amenBtn(){ var b = $("#zAmen"); b.setAttribute("aria-pressed", String(MAP.showAmen)); b.setAttribute("aria-label", MAP.showAmen ? "Amaga les fonts i els lavabos" : "Mostra les fonts d'aigua i els lavabos públics"); }
    amenBtn();
    $("#zAmen").addEventListener("click", function(){ MAP.showAmen = !MAP.showAmen; LS.set("solparc.amen", MAP.showAmen); amenBtn(); if(!MAP.showAmen && MAP.selAmen){ MAP.selAmen = null; hideTip(); } mapReq(); toast(MAP.showAmen ? "Fonts i lavabos visibles. Les fonts apareixen en apropar el mapa." : "Fonts i lavabos amagats."); });
    $("#zLib").addEventListener("click", function(){ MAP.showLib = !MAP.showLib; LS.set("solparc.libs", MAP.showLib); libBtn(); if(!MAP.showLib && MAP.selLib){ MAP.selLib = null; hideTip(); } mapReq(); });
    bindStreetSearch($("#mq"), $("#mResults"), pickStreet);
  }
  function zoomAt(x, y, f){ var wx = MAP.cx + (x-MAP.w/2)/MAP.s, wy = MAP.cy + (y-MAP.h/2)/MAP.s; MAP.s = Math.max(0.02, Math.min(6, MAP.s*f)); MAP.cx = wx - (x-MAP.w/2)/MAP.s; MAP.cy = wy - (y-MAP.h/2)/MAP.s; mapReq(); }
  function mapResize(){
    if(!MAP.inited) return;
    var r = $("#mapWrap").getBoundingClientRect(); if(!r.width || !r.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), pw = Math.round(r.width*dpr), ph = Math.round(r.height*dpr);
    MAP.dpr = dpr; MAP.w = r.width; MAP.h = r.height;
    if(MAP.cv.width !== pw || MAP.cv.height !== ph){ MAP.cv.width = pw; MAP.cv.height = ph; }
    mapDraw();
  }
  function mapReq(){ if(!MAP.inited || MAP.need) return; MAP.need = true; requestAnimationFrame(function(){ MAP.need = false; mapDraw(); }); }
  function mapRefreshViews(ctx){ if(!MAP.inited) return; getViews(ctx); MAP.views = VC.map; }
  function parkRadius(p, s){ if(s < 0.05) return 3.5; var rm = p.area ? Math.sqrt(p.area/Math.PI) : 6; return Math.max(5, Math.min(34, rm*s)); }
  function setPlacing(on, html){
    MAP.placing = !!on;
    $("#mapWrap").classList.toggle("placing", MAP.placing);
    $("#placeBtn").textContent = MAP.placing ? "Fet" : "Marca on som";
    $("#placeBtn").setAttribute("aria-pressed", String(MAP.placing));
    if(MAP.placing) showTip(html || '<strong>Toqueu el mapa on sou.</strong> Els parcs i el sol es calcularan des d\'eixe punt.');
    else if(!html) hideTip();
  }
  function showTip(html){ var t = $("#mapTip"); t.innerHTML = '<button class="tip-x" type="button" data-tipclose aria-label="Tanca">' + icon("x") + '</button>' + html; t.hidden = false; }
  function hideTip(){ $("#mapTip").hidden = true; }
  function parkTip(p){
    var v = MAP.views[p.id] || viewOf(p, ctxNow());
    showTip('<div class="tip-head"><strong>'+esc(p.name)+'</strong><span class="d">'+(v.d!=null ? esc(fmtDist(v.d)) : '')+'</span></div>' +
      (v.now && v.now.text ? '<span class="tip-now k-'+v.now.kind+'">'+esc(v.now.text)+'</span>' : '') +
      '<div class="actions"><button class="btn primary" type="button" data-open="'+esc(p.id)+'">Obri la fitxa</button></div>');
  }
  var LIBS = null;
  function libs(){
    if(!LIBS){ var d = []; try{ d = JSON.parse(document.getElementById("libData").textContent) || []; }catch(e){ d = []; }
      LIBS = d.map(function(b){ var q = toXY(b.la, b.lo); return {n:String(b.n), la:b.la, lo:b.lo, x:q[0], y:q[1]}; }); }
    return LIBS;
  }
  MAP.showLib = LS.get("solparc.libs") !== false; MAP.selLib = null; MAP.busy = false;
  MAP.showAmen = LS.get("solparc.amen") !== false; MAP.selAmen = null;
  var FONT_MIN_S = 0.3;
  function amenSize(k, s){ return k === "w" ? (s < 0.2 ? 5 : s < 0.6 ? 6.5 : 8) : (s < 0.6 ? 4 : 5.5); }
  function nearParksHTML(x, y){
    var near = S.parks.filter(function(p){ return p.xy; }).map(function(p){ return {p:p, d:Math.hypot(p.xy[0]-x, p.xy[1]-y)}; })
      .filter(function(o){ return o.d <= 500; }).sort(function(a, c){ return a.d - c.d; }).slice(0, 3);
    return near.length ? '<span class="tip-sub">Zones de jocs a prop:</span><div class="tip-parks">' + near.map(function(o){ return '<button type="button" data-open="'+esc(o.p.id)+'"><span>'+esc(o.p.name)+'</span><span class="d">'+esc(fmtDist(o.d))+'</span></button>'; }).join("") + '</div>' : '<span class="tip-sub">No hi ha cap zona de jocs a menys de 500 m.</span>';
  }
  function amenTip(a){
    var d = haversine(S.loc.lat, S.loc.lon, a.la, a.lo), sub = [];
    if(a.k === "w"){ var b = wcBits(a); if(b.length) sub.push(cap(b.join(", "))); if(wcHours(a)) sub.push(wcHours(a)); }
    showTip('<div class="tip-head"><strong>'+(a.k === "f" ? "Font d'aigua potable" : "Lavabo públic")+'</strong><span class="d">'+esc(fmtDist(d))+'</span></div>' +
      sub.map(function(t){ return '<span class="tip-sub">'+esc(t)+'</span>'; }).join("") +
      nearParksHTML(a.x, a.y) +
      '<div class="actions"><a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination='+a.la+','+a.lo+'&amp;travelmode=walking">Com arribar-hi</a>' + osmNoteLink(a.la, a.lo) + '</div>');
  }
  function focusAmen(k, i){
    var a = amenById(k, i); if(!a) return;
    if($("#detailSheet").open) $("#detailSheet").close();
    setTab("mapa");
    if(!MAP.showAmen){ MAP.showAmen = true; LS.set("solparc.amen", true); var b = $("#zAmen"); if(b){ b.setAttribute("aria-pressed", "true"); } }
    if(MAP.s < 0.8 || MAP.s > 1.6) MAP.s = 1.1;
    MAP.cx = a.x; MAP.cy = a.y + (MAP.h || 420)*0.24/MAP.s;
    MAP.sel = null; MAP.selLib = null; MAP.selAmen = a; setPlacing(false); amenTip(a); mapReq();
  }
  function libTip(b){
    var d = haversine(S.loc.lat, S.loc.lon, b.la, b.lo);
    var near = S.parks.filter(function(p){ return p.xy; }).map(function(p){ return {p:p, d:Math.hypot(p.xy[0]-b.x, p.xy[1]-b.y)}; })
      .filter(function(x){ return x.d <= 500; }).sort(function(a, c){ return a.d - c.d; }).slice(0, 3);
    showTip('<div class="tip-head"><strong>'+esc(b.n)+'</strong><span class="d">'+esc(fmtDist(d))+'</span></div>' +
      '<span class="tip-sub">Biblioteca pública</span>' +
      (near.length ? '<span class="tip-sub">Zones de jocs a prop:</span><div class="tip-parks">' + near.map(function(x){ return '<button type="button" data-open="'+esc(x.p.id)+'"><span>'+esc(x.p.name)+'</span><span class="d">'+esc(fmtDist(x.d))+'</span></button>'; }).join("") + '</div>' : '<span class="tip-sub">No hi ha cap zona de jocs a menys de 500 m.</span>') +
      '<div class="actions"><a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination='+b.la+','+b.lo+'">Com arribar-hi</a>' + osmNoteLink(b.la, b.lo) + '</div>');
  }
  function libSize(s){ return s < 0.05 ? 5 : s < 0.2 ? 7 : 9; }
  function mapTap(x, y){
    var s = MAP.s, wx = MAP.cx + (x-MAP.w/2)/s, wy = MAP.cy + (y-MAP.h/2)/s;
    if(MAP.placing){
      var ll = toLL(wx, wy), nm = nearestStreetName(wx, wy, 120);
      setLoc({lat:ll.lat, lon:ll.lon, label: nm ? "Prop de " + nm : null});
      MAP.hl = null;
      setPlacing(false, true);
      showTip('<strong>Ubicació guardada' + (nm ? ': prop de ' + esc(nm) : '') + '.</strong> Les distàncies i les recomanacions ja es calculen des d\'ací.');
      mapReq(); return;
    }
    if(MAP.showLib){
      var lb = null, ld = 1e9, ls = libSize(s) + 8;
      libs().forEach(function(b){ var d = Math.hypot((b.x-wx)*s, (b.y-wy)*s); if(d < ls && d < ld){ ld = d; lb = b; } });
      if(lb){ MAP.selLib = lb; MAP.sel = null; MAP.selAmen = null; libTip(lb); mapReq(); return; }
    }
    MAP.selLib = null;
    var best = null, bd = 1e9;
    S.parks.forEach(function(p){ if(!p.xy) return; var d = Math.hypot((p.xy[0]-wx)*s, (p.xy[1]-wy)*s); if(d < parkRadius(p, s) + 10 && d < bd){ bd = d; best = p; } });
    var am = null, ad = 1e9;
    if(MAP.showAmen){
      var A = amen(), test = function(a){ var d = Math.hypot((a.x-wx)*s, (a.y-wy)*s); if(d < amenSize(a.k, s) + 7 && d < ad){ ad = d; am = a; } };
      A.w.forEach(test); if(s >= FONT_MIN_S) A.f.forEach(test);
    }
    if(am && (!best || ad < bd)){ MAP.selAmen = am; MAP.sel = null; amenTip(am); mapReq(); return; }
    MAP.selAmen = null;
    if(best){ MAP.sel = best.id; parkTip(best); mapReq(); return; }
    MAP.sel = null;
    var n2 = nearestStreetName(wx, wy, Math.max(12, 22/s));
    if(n2) showTip('<span class="muted">' + esc(n2) + '</span>'); else hideTip();
    mapReq();
  }
  function focusPark(id){
    var p = S.parks.filter(function(x){ return x.id===id; })[0]; if(!p || !p.xy) return;
    if($("#detailSheet").open) $("#detailSheet").close();
    setTab("mapa");
    MAP.cx = p.xy[0]; MAP.cy = p.xy[1]; if(MAP.s < 0.8) MAP.s = 1.1;
    MAP.sel = id; MAP.selLib = null; MAP.selAmen = null; setPlacing(false); parkTip(p); mapReq();
  }

  // ---------- dibuix del mapa ----------
  var TOKC = {key:null, v:{}}, DARKQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function themeKey(){ return (document.documentElement.getAttribute("data-theme") || "") + (DARKQ && DARKQ.matches ? "d" : "l"); }
  function mapTok(n){
    var key = themeKey();
    if(TOKC.key !== key){ TOKC = {key:key, v:{}, cs:getComputedStyle(document.documentElement)}; }
    if(!(n in TOKC.v)) TOKC.v[n] = TOKC.cs.getPropertyValue(n).trim();
    return TOKC.v[n];
  }
  function themeChanged(){
    TOKC.key = null; BASE = null; mapReq();
    if(S.openId && $("#detailSheet").open){ var p = S.parks.filter(function(x){ return x.id===S.openId; })[0]; if(p && p.xy) drawMini(p); }
  }
  if(DARKQ){ if(DARKQ.addEventListener) DARKQ.addEventListener("change", themeChanged); else if(DARKQ.addListener) DARKQ.addListener(themeChanged); }
  if(window.MutationObserver) new MutationObserver(themeChanged).observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});

  // Capa base (terra, verd, aigua, carrers i rètols) per a una vista V = {cx, cy, s, w, h}; no depén de l'estat del mapa gran.
  function drawBase(g, V, hl){
    var s = V.s, W = V.w, H = V.h, ox = W/2 - V.cx*s, oy = H/2 - V.cy*s, tok = mapTok;
    var x0 = V.cx - W/2/s - 20, x1 = V.cx + W/2/s + 20, y0 = V.cy - H/2/s - 20, y1 = V.cy + H/2/s + 20, i, j, a;
    function vis(b){ return b[2] >= x0 && b[0] <= x1 && b[3] >= y0 && b[1] <= y1; }
    function path(p, close){ g.moveTo(p[0]*s+ox, p[1]*s+oy); for(var n=2;n<p.length;n+=2) g.lineTo(p[n]*s+ox, p[n+1]*s+oy); if(close) g.closePath(); }
    g.fillStyle = tok("--map-bg"); g.fillRect(0, 0, W, H);
    if(!GEO) return;
    var qid = ++GEO.qid, ids = gridQuery(GEO.gPoly, GEO.sP, qid, x0, y0, x1, y1, []), by = [[], [], []];
    for(i=0;i<ids.length;i++){ var P = GEO.polys[ids[i]]; if(vis(P.b)) by[P.t].push(P.p); }
    [[0,"--map-green"],[2,"--map-sand"],[1,"--map-water"]].forEach(function(t){
      a = by[t[0]]; if(!a.length) return;
      g.beginPath(); for(j=0;j<a.length;j++) path(a[j], true); g.fillStyle = tok(t[1]); g.fill();
    });
    g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); GEO.lines.forEach(function(l){ if(vis(l.b)) path(l.p, false); }); g.strokeStyle = tok("--map-water-line"); g.lineWidth = Math.max(1.2, 6*s); g.stroke();
    ids = gridQuery(GEO.gMajor, GEO.sW, qid, x0, y0, x1, y1, []);
    if(s >= 0.07) gridQuery(GEO.gMinor, GEO.sW, qid, x0, y0, x1, y1, ids);
    var cls = [[], [], [], [], [], []];
    for(i=0;i<ids.length;i++){ var w = GEO.ways[ids[i]]; if(vis(w.b)) cls[w.c].push(w); }
    [[5,3.5,"--map-street",1],[4,5,"--map-street",0.9],[3,7,"--map-street",1.2],[2,9,"--map-major",1.6],[1,11,"--map-major",2],[0,13,"--map-major",2.4]].forEach(function(c){
      a = cls[c[0]]; if(!a.length || (c[0] === 3 && s < 0.035)) return;
      g.beginPath(); for(j=0;j<a.length;j++) path(a[j].p, false);
      g.strokeStyle = tok(c[2]); g.lineWidth = Math.min(22, Math.max(c[3], c[1]*s));
      g.setLineDash(c[0] === 5 ? [Math.max(2, 3*s), Math.max(2, 3*s)] : []);
      g.stroke();
    });
    g.setLineDash([]);
    if(hl){ g.beginPath(); hl.ways.forEach(function(n){ path(GEO.ways[n].p, false); }); g.strokeStyle = tok("--info"); g.globalAlpha = .55; g.lineWidth = Math.max(5, 14*s); g.stroke(); g.globalAlpha = 1; }
    if(s > 0.4){
      var cand = []; for(i=0;i<5;i++){ if(i === 4 && s < 0.6) break; a = cls[i]; for(j=0;j<a.length;j++) if(a[j].rank) cand.push(a[j]); }
      cand.sort(function(p, q){ return p.rank - q.rank; });
      drawLabels(g, V, ox, oy, cand, tok);
    }
  }
  function drawLabels(g, V, ox, oy, cand, tok){
    var s = V.s, max = Math.round(60 + V.w*V.h/4500);
    g.font = "700 11px 'Atkinson Hyperlegible', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    var placed = [], byName = {}, count = 0, halo = tok("--map-bg"), ink = tok("--map-label");
    for(var k=0; k<cand.length && count < max; k++){
      var w = cand[k], p = w.p, best = 0, bi = -1;
      for(var j=0;j+3<p.length;j+=2){ var dx=(p[j+2]-p[j])*s, dy=(p[j+3]-p[j+1])*s, L=dx*dx+dy*dy; if(L>best){ best=L; bi=j; } }
      if(bi < 0) continue;
      var text = shortName(GEO.names[w.n]), tw = g.measureText(text).width; best = Math.sqrt(best);
      if(best < tw + 18) continue;
      var x = ((p[bi]+p[bi+2])/2)*s+ox, y = ((p[bi+1]+p[bi+3])/2)*s+oy;
      if(x < 0 || y < 0 || x > V.w || y > V.h) continue;
      if(V.fit && (x < tw/2+4 || x > V.w-tw/2-4 || y < tw/2+4 || y > V.h-tw/2-4)){
        var ca = Math.abs(p[bi+2]-p[bi]), sa = Math.abs(p[bi+3]-p[bi+1]), n2 = Math.hypot(ca, sa) || 1, ex = ca/n2*tw/2 + 8, ey = sa/n2*tw/2 + 8;
        if(x < ex || x > V.w-ex || y < ey || y > V.h-ey) continue;
      }
      var prev = byName[w.n]; if(prev && prev.some(function(q){ return Math.hypot(q[0]-x, q[1]-y) < 260; })) continue;
      var a = Math.atan2(p[bi+3]-p[bi+1], p[bi+2]-p[bi]); if(a > Math.PI/2) a -= Math.PI; if(a < -Math.PI/2) a += Math.PI;
      var hw = Math.abs(Math.cos(a))*tw/2 + Math.abs(Math.sin(a))*7 + 3, hh = Math.abs(Math.sin(a))*tw/2 + Math.abs(Math.cos(a))*7 + 3;
      if(placed.some(function(r){ return Math.abs(r[0]-x) < r[2]+hw && Math.abs(r[1]-y) < r[3]+hh; })) continue;
      placed.push([x, y, hw, hh]); (byName[w.n] = byName[w.n] || []).push([x, y]); count++;
      g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 3.5; g.strokeStyle = halo; g.strokeText(text, 0, 0); g.fillStyle = ink; g.fillText(text, 0, 0); g.restore();
    }
  }
  // Marques damunt de la base: parcs, biblioteques, on som i escala. o = {views, sel, selLib, showLib}
  function starAt(g, x, y, R, fill, line){
    g.beginPath();
    for(var i = 0; i < 10; i++){ var a = -Math.PI/2 + i*Math.PI/5, rr = i % 2 ? R*.45 : R; g[i ? "lineTo" : "moveTo"](x + rr*Math.cos(a), y + rr*Math.sin(a)); }
    g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 1.3; g.lineJoin = "round"; g.strokeStyle = line; g.stroke();
  }
  function drawMarkers(g, V, o){
    var s = V.s, W = V.w, H = V.h, ox = W/2 - V.cx*s, oy = H/2 - V.cy*s, tok = mapTok;
    var x0 = V.cx - W/2/s - 60, x1 = V.cx + W/2/s + 60, y0 = V.cy - H/2/s - 60, y1 = V.cy + H/2/s + 60;
    var kindCol = {good:tok("--shade"), hot:tok("--hot"), cool:tok("--sun"), off:tok("--night")}, ring = tok("--surface"), sel = null;
    function col(p){ var v = o.views[p.id]; return kindCol[v && v.now ? v.now.kind : "good"] || kindCol.good; }
    if(o.showAmen){
      var A = amen(), wc = tok("--water"), cw = tok("--wc"), ink = tok("--ink");
      if(s >= FONT_MIN_S) A.f.forEach(function(a){
        if(a.x < x0 || a.x > x1 || a.y < y0 || a.y > y1) return;
        var px = a.x*s+ox, py = a.y*s+oy, on = a === o.selAmen, r = amenSize("f", s) + (on ? 2 : 0);
        g.beginPath(); g.moveTo(px, py - r*1.55); g.bezierCurveTo(px + r*.55, py - r*.75, px + r, py - r*.35, px + r, py + r*.1);
        g.arc(px, py + r*.1, r, 0, Math.PI); g.bezierCurveTo(px - r, py - r*.35, px - r*.55, py - r*.75, px, py - r*1.55); g.closePath();
        g.fillStyle = wc; g.fill(); g.lineWidth = on ? 2.5 : 1.4; g.strokeStyle = on ? ink : ring; g.stroke();
      });
      A.w.forEach(function(a){
        if(a.x < x0 || a.x > x1 || a.y < y0 || a.y > y1) return;
        var px = a.x*s+ox, py = a.y*s+oy, on = a === o.selAmen, h = amenSize("w", s) + (on ? 2 : 0);
        g.beginPath(); if(g.roundRect) g.roundRect(px-h, py-h, h*2, h*2, Math.max(2, h/3)); else g.rect(px-h, py-h, h*2, h*2);
        g.fillStyle = cw; g.fill(); g.lineWidth = on ? 2.5 : 1.5; g.strokeStyle = on ? ink : ring; g.stroke();
        if(h >= 6.5){ g.font = "700 " + Math.round(h*0.95) + "px 'Atkinson Hyperlegible', system-ui, sans-serif"; g.fillStyle = ring; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("WC", px, py + .5); }
      });
    }
    S.parks.forEach(function(p){
      var q = p.xy; if(!q || q[0] < x0 || q[0] > x1 || q[1] < y0 || q[1] > y1) return;
      if(p.id === o.sel){ sel = p; return; }
      var r = parkRadius(p, s);
      g.beginPath(); g.arc(q[0]*s+ox, q[1]*s+oy, r, 0, Math.PI*2);
      g.fillStyle = col(p); g.globalAlpha = p.priv ? .4 : .9; g.fill(); g.globalAlpha = 1;
      g.lineWidth = r > 6 ? 2 : 1.2; g.strokeStyle = ring; g.stroke();
    });
    var sc = tok("--sun"), sk = tok("--ink");
    S.parks.forEach(function(p){
      var q = p.xy; if(!isFav(p.id) || p.id === o.sel || !q || q[0] < x0 || q[0] > x1 || q[1] < y0 || q[1] > y1) return;
      var r = parkRadius(p, s); starAt(g, q[0]*s+ox + r*.75, q[1]*s+oy - r*.75, Math.max(5.5, Math.min(9, r*.8)), sc, sk);
    });
    if(sel){ var q2 = sel.xy, r2 = parkRadius(sel, s) + 3;
      g.beginPath(); g.arc(q2[0]*s+ox, q2[1]*s+oy, r2 + 5, 0, Math.PI*2); g.fillStyle = tok("--ink"); g.globalAlpha = .18; g.fill(); g.globalAlpha = 1;
      g.beginPath(); g.arc(q2[0]*s+ox, q2[1]*s+oy, r2, 0, Math.PI*2); g.fillStyle = col(sel); g.fill(); g.lineWidth = 3; g.strokeStyle = tok("--ink"); g.stroke(); }
    if(o.showLib){
      var lc = tok("--lib"), lz = libSize(s);
      libs().forEach(function(b){
        if(b.x < x0 || b.x > x1 || b.y < y0 || b.y > y1) return;
        var px = b.x*s+ox, py = b.y*s+oy, on = b === o.selLib, h = lz + (on ? 3 : 0);
        g.beginPath(); if(g.roundRect) g.roundRect(px-h, py-h, h*2, h*2, Math.max(2, h/3)); else g.rect(px-h, py-h, h*2, h*2);
        g.fillStyle = lc; g.fill(); g.lineWidth = on ? 3 : 2; g.strokeStyle = on ? tok("--ink") : ring; g.stroke();
        if(h >= 7){ g.beginPath(); g.moveTo(px, py-h*0.45); g.lineTo(px, py+h*0.5); g.moveTo(px-h*0.55, py-h*0.35); g.lineTo(px-h*0.55, py+h*0.45); g.lineTo(px, py+h*0.55); g.lineTo(px+h*0.55, py+h*0.45); g.lineTo(px+h*0.55, py-h*0.35);
          g.strokeStyle = ring; g.lineWidth = 1.6; g.stroke(); }
      });
    }
    var me = toXY(S.loc.lat, S.loc.lon), mx = me[0]*s+ox, my = me[1]*s+oy;
    g.beginPath(); g.arc(mx, my, 16, 0, Math.PI*2); g.fillStyle = tok("--info"); g.globalAlpha = .18; g.fill(); g.globalAlpha = 1;
    g.beginPath(); g.arc(mx, my, 7, 0, Math.PI*2); g.fillStyle = tok("--info"); g.fill(); g.lineWidth = 3; g.strokeStyle = ring; g.stroke();
    if(!GEO){
      g.font = "700 13px 'Atkinson Hyperlegible', system-ui, sans-serif"; g.fillStyle = tok("--ink-soft"); g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(GEO_ERR ? "No s’han pogut carregar els carrers" : "Carregant els carrers…", W/2, Math.min(70, H/2));
    }
    var target = 90/s, nice = [20,50,100,200,500,1000,2000,5000,10000], m = nice[0];
    nice.forEach(function(n){ if(n <= target) m = n; });
    var px2 = m*s, bx = 12, by = H - 14;
    g.lineCap = "butt"; g.strokeStyle = tok("--ink"); g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by-5); g.lineTo(bx, by); g.lineTo(bx+px2, by); g.lineTo(bx+px2, by-5); g.stroke();
    g.font = "600 11px 'IBM Plex Mono', ui-monospace, monospace"; g.fillStyle = tok("--ink"); g.textAlign = "left"; g.textBaseline = "bottom";
    g.fillText(m >= 1000 ? (m/1000) + " km" : m + " m", bx + 4, by - 4);
  }
  // La base es dibuixa una vegada en un llenç a part, amb marge; en arrossegar només es recol·loca la imatge.
  var BASE = null;
  function renderBase(V, key){
    var dpr = MAP.dpr, m = V.w*V.h*dpr*dpr > 2.4e6 ? 0.15 : 0.3, bw = V.w*(1+2*m), bh = V.h*(1+2*m);
    var cv = (BASE && BASE.cv) || document.createElement("canvas"), pw = Math.round(bw*dpr), ph = Math.round(bh*dpr);
    if(cv.width !== pw || cv.height !== ph){ cv.width = pw; cv.height = ph; }
    var g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBase(g, {cx:V.cx, cy:V.cy, s:V.s, w:bw, h:bh}, MAP.hl);
    return {cv:cv, key:key, dpr:dpr, s:V.s, x0:V.cx - bw/2/V.s, x1:V.cx + bw/2/V.s, y0:V.cy - bh/2/V.s, y1:V.cy + bh/2/V.s};
  }
  function mapDraw(){
    if(!MAP.inited || $("#tab-mapa").hidden || !MAP.w) return;
    var nl = document.getElementById("osmNoteMap");
    if(nl){ var cl = toLL(MAP.cx, MAP.cy); nl.href = osmNoteUrl(cl.lat, cl.lon, MAP.s >= 1 ? 19 : MAP.s >= 0.3 ? 17 : 15); }
    var g = MAP.g, dpr = MAP.dpr, V = {cx:MAP.cx, cy:MAP.cy, s:MAP.s, w:MAP.w, h:MAP.h}, hw = V.w/2/V.s, hh = V.h/2/V.s;
    var key = themeKey() + "|" + (GEO ? 1 : GEO_ERR ? 2 : 0) + "|" + (MAP.hl ? MAP.hl.name + MAP.hl.x : ""), B = BASE;
    var ok = B && B.key === key && B.dpr === dpr, k = ok ? V.s/B.s : 0;
    var inside = ok && V.cx-hw >= B.x0 && V.cx+hw <= B.x1 && V.cy-hh >= B.y0 && V.cy+hh <= B.y1;
    if(!(inside && k === 1) && !(ok && MAP.busy && k > 0.45 && k < 2.6)){ B = BASE = renderBase(V, key); k = 1; }
    var dx = (B.x0 - (V.cx-hw))*V.s*dpr, dy = (B.y0 - (V.cy-hh))*V.s*dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if(k === 1) g.drawImage(B.cv, Math.round(dx), Math.round(dy));
    else { g.fillStyle = mapTok("--map-bg"); g.fillRect(0, 0, MAP.cv.width, MAP.cv.height); g.drawImage(B.cv, dx, dy, B.cv.width*k, B.cv.height*k); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawMarkers(g, V, {views:MAP.views, sel:MAP.sel, selLib:MAP.selLib, showLib:MAP.showLib, showAmen:MAP.showAmen, selAmen:MAP.selAmen});
  }
  function drawMini(p){
    var cv = document.getElementById("dMap"); if(!cv || !$("#detailSheet").open || S.openId !== p.id || !p.xy) return;
    var r = cv.getBoundingClientRect(); if(!r.width || !r.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), pw = Math.round(r.width*dpr), ph = Math.round(r.height*dpr);
    if(cv.width !== pw || cv.height !== ph){ cv.width = pw; cv.height = ph; }
    var g = cv.getContext("2d"), V = {cx:p.xy[0], cy:p.xy[1], s:0.85, w:r.width, h:r.height, fit:true};
    getViews(ctxNow());
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBase(g, V, null);
    drawMarkers(g, V, {views:VC.map, sel:p.id, selLib:null, showLib:MAP.showLib, showAmen:true, selAmen:null});
    if(!GEO && !GEO_ERR) loadGeo().then(function(geo){ if(geo) drawMini(p); });
  }

  // ---------- events ----------
  function setTab(t){
    S.tab = t; LS.set("solparc.tab", t);
    $("#tab-sol").hidden = t!=="sol"; $("#tab-parcs").hidden = t!=="parcs"; $("#tab-mapa").hidden = t!=="mapa";
    document.querySelectorAll(".nav .tab").forEach(function(b){ if(b.getAttribute("data-tab")===t) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
    window.scrollTo(0,0);
    if(t==="mapa"){ mapInit(); mapResize(); } else if(MAP.placing) setPlacing(false);
    if(booted) renderAll();
  }
  var booted = false;

  document.addEventListener("click", async function(e){
    var el = e.target.closest ? e.target.closest("[data-open],[data-tab],[data-goto],[data-add],[data-filter],[data-close],[data-more],[data-mapfocus],[data-tipclose],[data-loc],[data-when],[data-wday],[data-wmin],[data-livenow],[data-fav],[data-favall],[data-amen],[data-info],[data-quick],[data-qpark],#dJocs,#dMap,#importBtn,#dEdit,#dDel,#rateSave,#rateDel,.stars button") : null;
    if(!el) return;
    if(el.hasAttribute("data-tipclose")){ hideTip(); MAP.sel = null; MAP.selLib = null; MAP.selAmen = null; if(MAP.placing) setPlacing(false); mapReq(); return; }
    if(el.hasAttribute("data-loc")) return $("#locBtn").click();
    if(el.hasAttribute("data-when")) return openWhen();
    if(el.hasAttribute("data-livenow")){ if($("#whenSheet").open) $("#whenSheet").close(); setWhen(null); toast("Tornem a l'hora d'ara."); return; }
    if(el.hasAttribute("data-wday")){ W.day = new Date(+el.getAttribute("data-wday")); wRender(); return; }
    if(el.hasAttribute("data-wmin")){ W.min = +el.getAttribute("data-wmin"); wRender(); return; }
    if(el.hasAttribute("data-info")){ var iid = el.getAttribute("data-info"), tgt = document.getElementById(iid); INFO[iid] = !INFO[iid]; el.setAttribute("aria-expanded", String(INFO[iid])); if(tgt) tgt.hidden = !INFO[iid]; return; }
    if(el.id === "dJocs" && S.openId) return openQuick(S.openId);
    if(el.hasAttribute("data-quick")) return openQuick(null);
    if(el.hasAttribute("data-qpark")) return qPick(el.getAttribute("data-qpark"));
    if(el.hasAttribute("data-amen")) return focusAmen(el.getAttribute("data-amen"), +el.getAttribute("data-ai"));
    if(el.hasAttribute("data-fav")){ if(S.openId) toggleFav(S.openId); return; }
    if(el.hasAttribute("data-favall")){ S.filters = {fav:true}; S.limit = 40; renderFilters(); return setTab("parcs"); }
    if(el.hasAttribute("data-open")) return openPark(el.getAttribute("data-open"));
    if(el.hasAttribute("data-tab")) return setTab(el.getAttribute("data-tab"));
    if(el.hasAttribute("data-goto")) return setTab(el.getAttribute("data-goto"));
    if(el.hasAttribute("data-add")) return openForm(null);
    if(el.hasAttribute("data-close")){ var dlg = el.closest("dialog"); if(dlg) dlg.close(); return; }
    if(el.hasAttribute("data-mapfocus")) return focusPark(el.getAttribute("data-mapfocus"));
    if(el.id === "dMap" && S.openId) return focusPark(S.openId);
    if(el.hasAttribute("data-more")){ S.limit += 40; renderList(ctxNow()); return; }
    if(el.hasAttribute("data-filter")){ var k=el.getAttribute("data-filter"); S.filters[k]=!S.filters[k]; S.limit=40; el.setAttribute("aria-pressed", String(!!S.filters[k])); renderList(ctxNow()); return; }
    if(el.matches(".stars button")){
      var crit = el.parentNode.getAttribute("data-crit"), n = +el.getAttribute("data-n");
      rateDraft[crit] = rateDraft[crit]===n ? 0 : n; rateDirty = true;
      Array.prototype.forEach.call(el.parentNode.children, function(b){ var bn=+b.getAttribute("data-n"); b.classList.toggle("on", bn<=rateDraft[crit]); b.setAttribute("aria-checked", String(bn===rateDraft[crit])); });
      return;
    }
    if(el.id==="rateSave"){
      var r = {}; CRITERIA.forEach(function(c){ if(rateDraft[c.k]) r[c.k]=rateDraft[c.k]; });
      var txt = $("#rateText").value.trim().slice(0,280); if(txt) r.text = txt;
      if(!r.ombra && !r.neteja && !r.jocs){ toast("Marca almenys una puntuació amb estreles."); return; }
      r.updatedAt = Date.now();
      var items = Object.assign({}, S.reviews[myKey()] || {}); items[S.openId] = r;
      el.disabled = true;
      var ok = await writeMyReviews(items);
      el.disabled = false;
      if(ok){ toast("Valoració guardada. Gràcies!"); renderRateForm(); }
      return;
    }
    if(el.id==="rateDel"){
      var it = Object.assign({}, S.reviews[myKey()] || {}); delete it[S.openId];
      if(await writeMyReviews(it)){ toast("Valoració esborrada."); renderRateForm(); }
      return;
    }
    if(el.id==="dEdit") return openForm(S.openId);
    if(el.id==="dDel"){
      if(el.getAttribute("data-confirm")!=="1"){ el.setAttribute("data-confirm","1"); el.textContent = OSM_BY_ID[S.openId] ? "Toca de nou per a restaurar-la" : "Toca de nou per a eliminar"; return; }
      var id = S.openId;
      var wasOsm = !!OSM_BY_ID[id];
      if(await deletePark(id)){ $("#detailSheet").close(); S.openId=null; toast(wasOsm ? "Fitxa restaurada amb les dades d'OpenStreetMap." : "Parc eliminat."); }
      return;
    }
    if(el.id==="importBtn"){
      var old = (LS.get("solparc_parks_v1")||[]).filter(function(p){ return p && !p.example && p.name; });
      var map = {sombra:"molta", mixto:"parcial", sol:"poca"};
      el.disabled = true;
      for(var i=0;i<old.length;i++){
        var o=old[i], nid=newId();
        var okk = await writePark(nid, {name:String(o.name).slice(0,80), lat:isNum(o.lat)?o.lat:null, lon:isNum(o.lon)?o.lon:null, ombra:map[o.tag]||"parcial", terra:"cautxu", edats:[], feat:{}, nota:"", createdBy:myKey(), createdAt:Date.now(), updatedAt:Date.now()});
        if(!okk){ el.disabled=false; return; }
      }
      LS.set("solparc.imported", true); toast("Parcs importats."); renderImport();
      return;
    }
  });

  document.querySelectorAll("dialog.sheet").forEach(function(d){
    d.addEventListener("click", function(e){ if(e.target===d) d.close(); });
    d.addEventListener("close", toastHome);
  });
  $("#detailSheet").addEventListener("close", function(){ S.openId = null; });

  var qTimer = null;
  $("#q").addEventListener("input", function(){ var el = this; clearTimeout(qTimer); qTimer = setTimeout(function(){ S.q = el.value; S.limit = 40; renderList(ctxNow()); }, 120); });
  $("#sort").addEventListener("change", function(){ S.sort=this.value; S.limit=40; renderList(ctxNow()); });
  $("#addBtn").addEventListener("click", function(){ openForm(null); });
  $("#locBtn").addEventListener("click", function(){ $("#lCoords").value = S.loc.example ? "" : S.loc.lat.toFixed(5)+", "+S.loc.lon.toFixed(5); $("#lStreet").value = ""; $("#lResults").innerHTML = ""; showSheet($("#locSheet")); });

  function setLoc(l){ S.loc = {lat:l.lat, lon:l.lon}; if(l.label) S.loc.label = String(l.label).slice(0,80); LS.set("solparc.loc", S.loc); ctxCache=null; if($("#locSheet").open) $("#locSheet").close(); renderAll(); mapReq(); }
  bindStreetSearch($("#lStreet"), $("#lResults"), pickStreet);
  $("#lPick").addEventListener("click", function(){ $("#locSheet").close(); setTab("mapa"); setPlacing(true); });
  $("#lGps").addEventListener("click", function(){
    var b=this; b.disabled=true; b.textContent="Localitzant…";
    getGps(function(l, err){ b.disabled=false; b.textContent="Usa la ubicació del dispositiu"; if(l){ var q = toXY(l.lat, l.lon), nm = nearestStreetName(q[0], q[1], 120); setLoc({lat:l.lat, lon:l.lon, label: nm ? "Prop de " + nm : null}); toast("Ubicació actualitzada."); } else toast(err); });
  });
  $("#lSet").addEventListener("click", function(){ var c=parseCoords($("#lCoords").value); if(!c){ toast("Escriu-les així: 39.4699, -0.3763"); return; } setLoc(c); });
  $("#lReset").addEventListener("click", function(){ S.loc = EXAMPLE_LOC; LS.set("solparc.loc", null); ctxCache=null; MAP.hl=null; $("#locSheet").close(); renderAll(); mapReq(); });

  $("#fGps").addEventListener("click", function(){
    var b=this; b.disabled=true;
    getGps(function(l, err){ b.disabled=false; if(l){ $("#fCoords").value = l.lat.toFixed(6)+", "+l.lon.toFixed(6); toast("Ubicació del parc capturada."); } else toast(err); });
  });

  $("#qSave").addEventListener("click", qSave);
  $("#parkForm").addEventListener("submit", async function(e){
    e.preventDefault();
    var name = $("#fName").value.trim();
    if(!name){ toast("Posa-li un nom al parc."); return; }
    var raw = $("#fCoords").value.trim(), c = raw ? parseCoords(raw) : null;
    if(raw && !c){ toast("Les coordenades no s'entenen. Exemple: 39.4699, -0.3763"); return; }
    var prev = S.editId ? S.parks.filter(function(x){ return x.id===S.editId; })[0] : null;
    var feats = {}; FEATS.forEach(function(f){ feats[f.k] = $("#fFeat-"+f.k).checked; });
    var body = {
      name:name.slice(0,80), lat:c?c.lat:null, lon:c?c.lon:null,
      ombra:(document.querySelector('input[name="fOmbra"]:checked')||{}).value || "parcial",
      terra:$("#fTerra").value,
      edats:AGES.filter(function(a){ return $("#fAge-"+a.k).checked; }).map(function(a){ return a.k; }),
      feat:feats, jocs:JOCS.filter(function(j){ return $("#fJoc-"+j.k).checked; }).map(function(j){ return j.k; }), nota:$("#fNota").value.trim().slice(0,160),
      createdBy: prev && prev.createdBy ? prev.createdBy : myKey(), createdAt: prev && prev.createdAt ? prev.createdAt : Date.now(), updatedAt: Date.now()
    };
    var id = S.editId || newId();
    var btn=$("#fSave"); btn.disabled=true;
    var ok = await writePark(id, body);
    btn.disabled=false;
    if(ok){ $("#formSheet").close(); toast(prev ? "Fitxa actualitzada." : "Parc afegit. Ara pots valorar-lo!"); if(!prev){ setTab("parcs"); setTimeout(function(){ openPark(id); }, 350); } else openPark(id); }
  });

  // ---------- boot ----------
  buildFormToggles();
  rebuildParks();
  renderFilters();
  whenUI();
  $("#wTime").addEventListener("input", function(){ W.min = +this.value; wRender(); });
  $("#wDate").addEventListener("change", function(){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(this.value); if(m){ W.day = new Date(+m[1], +m[2]-1, +m[3]); wRender(); } });
  $("#wApply").addEventListener("click", function(){ var ms = wDraftMs(); $("#whenSheet").close(); setWhen(ms); });
  $("#sky").addEventListener("click", function(e){
    if(skyStart == null) return;
    var r = this.getBoundingClientRect(); if(!r.width) return;
    var frac = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width));
    var m = new Date(skyStart + frac*86400000);
    var mins = Math.max(300, Math.min(1380, Math.round((m.getHours()*60 + m.getMinutes())/10)*10));
    var d = new Date(skyStart); d.setHours(0, mins, 0, 0); setWhen(d.getTime());
  });
  // ---------- app instal·lable i sense connexió (només a la versió web pròpia) ----------
  var PWA = typeof SP_PWA !== "undefined" && !!SP_PWA, pwaPrompt = null, swWaiting = null, swReloading = false;
  function pwaStandalone(){ try{ return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }catch(e){ return false; } }
  function pwaIOS(){ var ua = navigator.userAgent || ""; return /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); }
  function pwaBox(){
    var box = $("#pwaBox"); if(!box) return;
    var ios = pwaIOS() && !pwaPrompt;
    var show = PWA && !pwaStandalone() && !LS.get("solparc.pwa.no") && (!!pwaPrompt || ios);
    box.hidden = !show; if(!show) return;
    $("#pwaText").textContent = ios ? "Per a tindre SolParc com una app a l'iPhone: obriu-la amb Safari, toqueu Compartir i després «Afig a la pantalla d'inici»."
      : "Instal·leu SolParc al mòbil: s'obri com una app i funciona sense connexió.";
    $("#pwaInstall").hidden = ios;
  }
  function offBar(){ var b = $("#offBar"); if(b) b.hidden = !PWA || navigator.onLine !== false; }
  function updBar(w){ swWaiting = w; var b = $("#updBar"); if(b) b.hidden = !w; }
  function swWatch(reg){
    if(reg.waiting && navigator.serviceWorker.controller) updBar(reg.waiting);
    reg.addEventListener("updatefound", function(){ var nw = reg.installing; if(!nw) return;
      nw.addEventListener("statechange", function(){ if(nw.state === "installed" && navigator.serviceWorker.controller) updBar(nw); }); });
    var last = Date.now();
    document.addEventListener("visibilitychange", function(){ if(!document.hidden && Date.now() - last > 3600e3){ last = Date.now(); reg.update().catch(function(){}); } });
  }
  if(PWA){
    window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); pwaPrompt = e; pwaBox(); });
    window.addEventListener("appinstalled", function(){ pwaPrompt = null; pwaBox(); toast("SolParc ja està instal·lada."); });
    window.addEventListener("online", offBar); window.addEventListener("offline", offBar);
    $("#pwaInstall").addEventListener("click", function(){ if(!pwaPrompt) return; var p = pwaPrompt; pwaPrompt = null;
      try{ p.prompt(); Promise.resolve(p.userChoice).then(function(){ pwaBox(); }, function(){ pwaBox(); }); }catch(e){ pwaBox(); } });
    $("#pwaNo").addEventListener("click", function(){ LS.set("solparc.pwa.no", 1); pwaBox(); });
    $("#updBtn").addEventListener("click", function(){ if(swWaiting){ swWaiting.postMessage("skip"); $("#updBtn").disabled = true; } });
    if("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")){
      navigator.serviceWorker.addEventListener("controllerchange", function(){ if(swReloading || !swWaiting) return; swReloading = true; location.reload(); });
      window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js").then(swWatch).catch(function(){}); });
    }
    pwaBox(); offBar();
    $("#privLink").hidden = false;
  }

  setTab(S.tab === "parcs" || S.tab === "mapa" ? S.tab : "sol");
  booted = true;
  renderAll();
  initData();
  function tick(){ if(document.hidden){ staleWhileHidden = true; return; } renderAll(); }
  setTimeout(function(){ tick(); setInterval(tick, 60000); }, 60000 - (Date.now() % 60000) + 200);
  document.addEventListener("visibilitychange", function(){ if(!document.hidden && staleWhileHidden){ staleWhileHidden = false; renderAll(); } });
  ["pointerenter","pointerdown","focus"].forEach(function(ev){ $("#tabMapa").addEventListener(ev, function(){ loadGeo(); }, {once:true}); });
})();
