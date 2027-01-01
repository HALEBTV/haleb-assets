// the API: on the same address when the panel is opened from its own address, else the Worker's
var API = location.hostname == "panel.halepsat.org" || /-haleb-panel\./.test(location.hostname) ? "" : "https://haleb-panel.bdwa046.workers.dev";
var PW = localStorage.getItem("pw") || "";
// who is signed in: the seller ("admin", with the password of the panel) or a distributor ("dist", with his own key).
// The distributors' part of the page is in dist.js, which is loaded before this file.
var ROLE = localStorage.getItem("role") == "dist" ? "dist" : "admin";
var DK = localStorage.getItem("dk") || "";
var DU = localStorage.getItem("du") || "";
var LR = ROLE;
var S = [], D = [], C = {}, MSG = "", Q = "", DQ = "", T = 15;
// The menu has five entries (v41): the home page, the customers, the requests, the distributors, and «المزيد», which leads to the pages
// that are not needed every day (SETP). The numbers of the pages are the ones that they always had (dist.js and site.js refer to them).
var TAB_DEV = 1, TAB_NEW = 2, TAB_DIST = 3, TAB_SITE = 4, TAB_SET = 5, TAB_EXP = 6, TAB_SRV = 7, TAB_MSG = 8, TAB_UPD = 9, TAB_GEN = 10, TAB_FB = 11, TAB_TRY = 12, TAB_FLT = 13, TAB_WEB = 14, TAB_HOME = 15, TAB_ONE = 16, TAB_MOV = 17, TAB_GONE = 18, TAB_LOG = 19;
var NAV = [
  [TAB_HOME, "الرئيسية", "home"],
  [TAB_DEV, "الزبائن", "users"],
  [TAB_TRY, "الطلبات", "inbox"],
  [TAB_DIST, "الموزعون", "shop"],
  [TAB_SET, "المزيد", "more"]
];
// the pages that «المزيد» leads to: [id, name, what is in it, icon]
var SETP = [
  [TAB_NEW, "أجهزة جديدة", "فتحت التطبيق وتنتظر التفعيل", "newdev"],
  [TAB_EXP, "الأجهزة المنتهية", "من انتهى مؤخراً", "clock"],
  [TAB_GONE, "أخدوا تجربة واختفوا", "ما فتحوا التطبيق من مدة", "eyeoff"],
  [TAB_MOV, "الأجهزة المنقولة", "من مين لمين ومتى", "swap"],
  [TAB_LOG, "سجل النشاط", "مين عمل شو ووقتيش", "log"],
  [TAB_MSG, "رسالة لكل المستخدمين", "تظهر مرة لكل زبون", "chat"],
  [TAB_FB, "تقييم العملاء", "التقييم والملاحظات", "star"],
  [TAB_SITE, "الموقع", "صفحة تحميل التطبيقات للزبائن وأرقامها", "globe"],
  [TAB_SRV, "السيرفرات", "الباقات التي يعرضها التطبيق", "server"],
  [TAB_UPD, "تحديث التطبيق", "رقم الإصدار ورابط التحديث", "upd"],
  [TAB_GEN, "إعدادات عامة", "أيام التجربة، رقم واتساب الإدارة", "sliders"]
];
function setp(n) {
  for (var i = 0; i < SETP.length; i++) if (SETP[i][0] == n) return SETP[i];
  return null;
}
// the icons (one line each, drawn with a stroke like the ones of the login page)
var IC = {
  eyeoff: '<path d="M4 4l16 16M9.5 5.6A10 10 0 0 1 12 5.300c5 0 8.300 3.700 9.500 6.700a13 13 0 0 1-2.700 3.900M6.200 7.700A13 13 0 0 0 2.500 12c1.200 3 4.500 6.700 9.500 6.700a10 10 0 0 0 4.300-1"/>',
  swap: '<path d="M4 8.5h14M14.5 5 18 8.5 14.5 12M20 15.5H6M9.500 12 6 15.500 9.500 19"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  log: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 14.5h6M9 18h3.5"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M8 21h8M12 17v4"/>',
  list: '<path d="M8.5 6H20M8.5 12H20M8.5 18H20"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.8a3.3 3.3 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.4 3.6 5.2"/>',
  server: '<rect x="3" y="4" width="18" height="6.5" rx="2"/><rect x="3" y="13.5" width="18" height="6.5" rx="2"/><path d="M7 7.25h.01M7 16.75h.01"/>',
  chat: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>',
  upd: '<circle cx="12" cy="12" r="9"/><path d="M12 16.5V8M8.5 11.5 12 8l3.5 3.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  newdev: '<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M8 21h8M12 17v4M12 8v5M9.5 10.5h5"/>',
  mine: '<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M8 21h8M12 17v4M9 11l2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
  gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3.5-6-3.5-5 0M12 8c1.5-3.5 6-3.5 5 0"/>',
  warn: '<path d="M12 3.5 21 19.5H3z"/><path d="M12 10v4.5M12 17h.01"/>',
  home: '<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z"/>',
  inbox: '<path d="M4 13l2.500-8h11L20 13v6H4z"/><path d="M4 13h5l1.200 2.500h3.600L15 13h5"/>',
  shop: '<path d="M4 9.500L5.500 4h13L20 9.500M5 10v10h14V10M9.500 20v-5.500h5V20"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  phone: '<path d="M6.500 4h3L11 8 9 9.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15.500 15.500 0 0 1 4.500 6a2 2 0 0 1 2-2z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
  out: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M9 8l-4 4 4 4M5 12h10"/>'
};
function ic(n) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; }
var HN = ["الهوست الأساسي", "البديل الثاني", "البديل الثالث", "البديل الرابع", "البديل الخامس"];

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
function p2(n) { return n < 10 ? "0" + n : "" + n; }
function say(t) { var e = $("msg"); e.textContent = t; e.style.display = "block"; clearTimeout(say.t); say.t = setTimeout(function () { e.style.display = "none"; }, 2800); }
function fail(e) {
  var m = e && e.message, c = e && e.code;
  // what the Worker said ("points", "stopped", ...) has its own words (the table is in dist.js)
  if (c && typeof ERR !== "undefined" && ERR[c]) { say(ERR[c](e)); return; }
  say(m === "401" ? (ROLE == "dist" ? "اسم المستخدم أو كلمة المرور غير صحيحة" : "كلمة المرور غير صحيحة") : (/^\d+$/.test(m || "") ? "الخادم لم ينفّذ الطلب (" + m + ")، حاول بعد قليل" : "تعذّر الاتصال بالخادم"));
}
// a request to the Worker; an answer that is not "ok" is an error: the number of the answer is the message, and
// e.status, e.code (what the Worker called the problem) and e.data (its whole answer) say the rest
function api(p, m, b) {
  var h = { "content-type": "application/json" };
  if (ROLE == "dist") { h["x-dist-key"] = DK; if (DU) h["x-dist-user"] = DU; } else h["x-admin-password"] = PW;
  return fetch(API + p, {
    method: m || "GET",
    headers: h,
    body: b ? JSON.stringify(b) : undefined
  }).then(function (r) {
    return r.json().then(function (j) { return j; }, function () { return {}; }).then(function (j) {
      if (!r.ok) {
        var e = new Error(String(r.status));
        e.status = r.status;
        e.code = j && typeof j.error === "string" ? j.error : "";
        e.data = j && typeof j === "object" ? j : {};
        throw e;
      }
      return j;
    });
  });
}

function shell() {
  $("app").innerHTML = '<div class="wrap"><h1>HALEB-TV</h1>' +
    '<div id="login"><div class="lg-box">' +
    '<div class="lg-brand"><span class="lg-logo" role="img" aria-label="حلب سات"></span><div class="lg-name"><span>HALEB</span> TV</div><div class="lg-sub">لوحة إدارة حلب سات</div></div>' +
    '<div class="seg" id="seg"></div>' +
    '<div id="pub"><label>اسم المستخدم</label><div class="lg-f"><span class="lg-i"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span><input class="mono" type="text" id="pu" autocomplete="username" autocapitalize="off" spellcheck="false"></div></div>' +
    '<label id="pwl"></label><div class="lg-f"><span class="lg-i"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span><input type="password" id="pw" autocomplete="current-password">' +
    '<button type="button" class="lg-eye" id="pweye" onclick="pwEye()" aria-label="إظهار كلمة المرور"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>' +
    '<div id="lmsg" class="lg-err"></div>' +
    '<button class="lg-go" id="lgo" onclick="login()">تسجيل الدخول <span>←</span></button>' +
    '<div class="lg-foot">إدارة خاصة · HALEB TV</div></div></div>' +
    // the seller's page: a bar at the top (the menu button and the name of the page) and the side menu; a distributor sees neither
    '<div id="main" style="display:none">' +
    '<header class="top" id="top"><button type="button" class="menub" id="menub" onclick="navOpen(true)" aria-label="القائمة" aria-expanded="false" aria-controls="drawer">' + ic("menu") + '</button>' +
    '<div class="ttl" id="ttl"></div><span class="lg-logo" role="img" aria-label="حلب سات"></span></header>' +
    '<aside class="drawer" id="drawer" aria-label="القائمة">' +
    '<div class="dr-brand"><span class="lg-logo" role="img" aria-label="حلب سات"></span><div><div class="dr-name"><span>HALEB</span> TV</div><div class="dr-sub">لوحة إدارة حلب سات</div></div></div>' +
    '<div class="dr-acc"><span class="dr-ava">ح</span><div><b>حلب سات</b><small>الحساب الأساسي</small></div></div>' +
    '<nav class="nav" id="tabs"></nav>' +
    '<button type="button" class="nv out" onclick="logout()">' + ic("out") + '<span>تسجيل الخروج</span></button></aside>' +
    '<div class="scrim" id="scrim" onclick="navOpen(false)"></div>' +
    '<div id="view"></div></div></div><nav class="bnav" id="bnav" aria-label="الأقسام"></nav>' +
    '<div id="bulk" class="bulk"></div><div id="msg" class="msg"></div>';
  $("pw").addEventListener("keydown", function (e) { if (e.key == "Enter") login(); });
  $("pu").addEventListener("keydown", function (e) { if (e.key == "Enter") $("pw").focus(); });
  loginRole(LR);
}
// the login box is one for both: the seller (the password of the panel) and a distributor (his own key)
function loginRole(r) {
  LR = r;
  $("seg").innerHTML = '<button class="' + (r == "admin" ? "on" : "") + '" onclick="loginRole(\'admin\')">إدارة التطبيق</button>' +
    '<button class="' + (r == "dist" ? "on" : "") + '" onclick="loginRole(\'dist\')">الإخوة الموزعين</button>';
  $("pwl").textContent = r == "dist" ? "كلمة المرور" : "كلمة مرور اللوحة";
  $("pub").style.display = r == "dist" ? "block" : "none";
  $("pw").type = "password";
  $("pweye").classList.remove("on");
  $("pw").className = r == "dist" ? "mono" : "";
  $("pw").value = "";
  $("pu").value = "";
  $("lmsg").textContent = "";
  lgBusy(false);
}
function pwEye() {
  var e = $("pw"), show = e.type == "password";
  e.type = show ? "text" : "password";
  $("pweye").classList.toggle("on", show);
}
// the button of the login box while the panel is asked
function lgBusy(b) {
  var g = $("lgo");
  if (!g) return;
  g.disabled = b;
  g.innerHTML = b ? '<i class="lg-spin"></i> جارٍ الدخول' : 'تسجيل الدخول <span>←</span>';
}
// the side menu, and the name of the page that is open at the top
function tabs() {
  var sp = setp(T), cur = sp ? TAB_SET : (T == TAB_ONE ? TAB_DEV : (isReq(T) ? TAB_TRY : T));
  var bd = function (n) { var v = n == TAB_TRY ? (BADGE[TAB_TRY] || 0) + (BADGE[TAB_WEB] || 0) + (BADGE[TAB_FLT] || 0) : 0; return v ? '<i class="nbd">' + (v > 99 ? "99+" : v) + '</i>' : ""; };
  $("bnav").innerHTML = NAV.map(function (n) { return '<button type="button" class="' + (cur == n[0] ? "on" : "") + '"' + (cur == n[0] ? ' aria-current="page"' : "") + ' onclick="go(' + n[0] + ')">' + ic(n[2]) + bd(n[0]) + '<span>' + n[1] + '</span></button>'; }).join("");
  if ($("rseg")) $("rseg").innerHTML = segHtml();
  $("tabs").innerHTML = NAV.map(function (n) {
    var on = cur == n[0];
    if (on) $("ttl").textContent = sp ? sp[1] : (T == TAB_ONE ? "صفحة الزبون" : n[1]);
    return '<button type="button" class="nv' + (on ? " on" : "") + '"' + (on ? ' aria-current="page"' : "") + ' onclick="go(' + n[0] + ')">' + ic(n[2]) + '<span>' + n[1] + '</span>' + bd(n[0]) + '</button>';
  }).join("");
}
// v40: the Back button of the phone goes one step back inside the panel (the owner, 2026-12-16): it closes the box, then the details of the
// device, then goes to the page before, and leaves the panel only from its first page. Every step that a tap opens is an entry of the
// history with what undoes it; a step that was closed by hand meanwhile is passed over.
var BKID = "b" + Date.now() + Math.floor(Math.random() * 1e6), BKI = 0, BKS = [null];
try { history.scrollRestoration = "manual"; } catch (e) {}
function bkLive(e) { try { return !!e && !e.done && e.alive(); } catch (x) { return false; } }
function bk(alive, undo) {
  var e = { alive: alive, undo: undo, done: false };
  // the step on top was closed by hand: its entry serves for this one
  if (BKI > 0 && !bkLive(BKS[BKI])) { BKS[BKI] = e; return; }
  BKI++; BKS.length = BKI; BKS[BKI] = e;
  try { history.pushState({ bk: BKID, i: BKI }, ""); } catch (x) {}
}
// the first page of the panel lies under any other that it opens on (a refresh, a button of Telegram)
function bkStart() {
  var s = history.state, under = !!(s && s.bk && s.i > 0);
  if (BKI || (s && s.bk === BKID)) return;
  try { history.replaceState({ bk: BKID, i: 0 }, ""); } catch (x) { return; }
  if (T != TAB_HOME && !under) bk(function () { return T != TAB_HOME; }, function () { pageTo(null); });
}
function pageNow() { return { t: T, one: ONE, y: window.scrollY, df: DF, dq: DQ, ds: DSHOW, dd: DDF, tr: TRQ, wr: WRQ, wn: WRN, fb: FBQ, fl: FLQ }; }
function pageTo(p) {
  closeModal(); navOpen(false);
  SEL = {}; SELMODE = false;
  if (p) { T = p.t; ONE = p.one || ""; DF = p.df; DQ = p.dq; DSHOW = p.ds; DDF = p.dd; TRQ = p.tr; WRQ = p.wr; WRN = p.wn; FBQ = p.fb; FLQ = p.fl; } else { T = TAB_HOME; DQ = ""; }
  tabs(); draw(); bulkBar(); window.scrollTo(0, 0); scrollBack(p ? p.y : 0);
}
window.addEventListener("popstate", function (ev) {
  var s = ev.state, k = s && s.bk === BKID ? s.i : -1, did = false, j;
  for (j = BKI; j > Math.max(k, 0); j--) if (bkLive(BKS[j])) { BKS[j].done = true; BKS[j].undo(); did = true; }
  BKI = Math.max(k, 0);
  if (did) return;
  // an entry of the panel as it was before a refresh: the first page, once, then on
  if (k < 0 && ROLE == "admin" && $("main").style.display == "block" && T != TAB_HOME) { pageTo(null); return; }
  try { history.back(); } catch (e) {}
});
function go(n) {
  var was = n != T ? pageNow() : null;
  navOpen(false);
  if (n == TAB_WEB) { n = TAB_TRY; RQS = "web"; } else if (n == TAB_TRY && T != TAB_TRY) RQS = "all";
  if (n != T) { SEL = {}; SELMODE = false; isEnd(); if (isDevPage(n)) DQ = ""; }
  T = n; tabs(); draw(); bulkBar(); window.scrollTo(0, 0);
  if (was) bk(function () { return true; }, function () { pageTo(was); });
  // a page of devices that is opened after a while shows the devices as they are now (nothing is drawn again if nothing changed)
  if ((isDevPage(n) || n == TAB_HOME) && DLOAD && Date.now() - DLOAD > 60000 && !BUSY) reloadD(true);
}
// the three pages of devices: the new ones, the expired ones, and all of them («المزيد» leads to the last)
function isDevPage(n) { n = n == null ? T : n; return n == TAB_NEW || n == TAB_EXP || n == TAB_DEV || n == TAB_GONE; }
// the way back of a page that «المزيد» leads to (a page that draws itself again, like the site, puts it in again)
function backBtn() { return setp(T) ? '<button type="button" class="back" onclick="go(TAB_SET)">→ المزيد</button>' : ""; }
function draw() {
  if (T == TAB_WEB) { T = TAB_TRY; RQS = "web"; }
  if (T == TAB_HOME) rHome(); else if (T == TAB_ONE) rOne(); else if (isDevPage()) rD(); else if (T == TAB_DIST) rDist(); else if (T == TAB_SITE) rSite();
  else if (T == TAB_SRV) rSrv(); else if (T == TAB_MSG) rMsg(); else if (T == TAB_FB) rFb(); else if (T == TAB_MOV) rMov(); else if (T == TAB_LOG) rLog(); else if (T == TAB_TRY) rTry(); else if (T == TAB_WEB) rWeb(); else if (T == TAB_FLT) rFlt(); else if (T == TAB_UPD) rUpd(); else if (T == TAB_GEN) rSet(); else rHub();
  if (isReq(T)) $("view").insertAdjacentHTML("afterbegin", '<div class="rseg" id="rseg">' + segHtml() + '</div>');
  if (setp(T) && !$("view").querySelector(".back")) $("view").insertAdjacentHTML("afterbegin", backBtn());
}
// the menu opens over the page on a phone (and is always there on a wide screen). The back button of the phone closes it
// instead of leaving the panel.
var NAVO = false;
function navOpen(b) {
  b = !!b;
  if (b == NAVO) return;
  NAVO = b;
  $("drawer").classList.toggle("open", b);
  $("scrim").classList.toggle("on", b);
  $("menub").setAttribute("aria-expanded", b ? "true" : "false");
  document.body.classList.toggle("navopen", b);
  if (b) {
    bk(function () { return NAVO; }, function () { navOpen(false); });
    var on = $("tabs").querySelector(".on");
    if (on) setTimeout(function () { if (NAVO) on.focus({ preventScroll: true }); }, 60);
  } else {
    $("menub").focus({ preventScroll: true });
  }
}
document.addEventListener("keydown", function (e) { if (e.key == "Escape" && NAVO) navOpen(false); });
// v38: a refresh of the page stays where the seller was: the page, its filter and the place in it (the owner, 2026-12-15). Kept for this
// tab of the browser only; a panel that is closed and opened again starts from its first page.
var OUT = false;
window.addEventListener("pagehide", function () {
  try {
    if (OUT || ROLE != "admin" || $("main").style.display != "block") return;
    sessionStorage.setItem("place", JSON.stringify({ t: T, one: ONE, y: window.scrollY, df: DF, dq: DQ, ds: DSHOW, tr: TRQ, wr: WRQ, wn: WRN, fb: FBQ, fl: FLQ }));
  } catch (e) {}
});
function placeBack() {
  try {
    var p = JSON.parse(sessionStorage.getItem("place") || "null");
    sessionStorage.removeItem("place");
    if (!p || !(setp(p.t) || isReq(p.t) || (p.t == TAB_ONE && find(p.one)) || NAV.some(function (n) { return n[0] == p.t; }))) return 0;
    if (/[?&](trial|go)=/.test(location.search)) return 0;
    T = p.t; ONE = p.one || ""; DF = p.df; DQ = p.dq; DSHOW = p.ds; TRQ = p.tr; WRQ = p.wr; WRN = p.wn; FBQ = p.fb; FLQ = p.fl;
    return Number(p.y) || 0;
  } catch (e) { return 0; }
}
// the button of a Telegram message: /?trial=<id> opens the box «أضف التجربة» of that request, /?go=web opens «طلبات الموقع». It is read after
// the log in, and taken out of the address, so that a refresh does not open it again.
var LINKTR = 0;
function linkOpen() {
  var q = location.search, m = /[?&]trial=(\d+)/.exec(q), w = /[?&]go=web\b/.test(q);
  if (!m && !w) return false;
  try { history.replaceState(history.state, "", location.pathname); } catch (e) {}
  if (w) { T = TAB_TRY; RQS = "web"; TRQ = "new"; return true; }
  T = TAB_TRY; TRQ = "new"; LINKTR = Number(m[1]);
  return true;
}
function linkTrial() {
  if (!LINKTR) return;
  var id = LINKTR, x = trOf(id);
  LINKTR = 0;
  if (x && x.status == "new") { tryAdd(id); return; }
  if (x) { TRQ = x.status; listTry(); }
  say(!x ? "هذا الطلب لم يعد موجوداً" : (x.status == "done" ? "هذه التجربة مضافة من قبل" : "هذا الطلب مرفوض"));
}
// the list of a page comes a moment later: waits for it (5 seconds at most), and stops when the seller touches the screen
function scrollBack(y) {
  if (!(y > 0)) return;
  var end = Date.now() + 5000, stop = false, off = function () { stop = true; };
  ["touchstart", "wheel", "keydown", "click"].forEach(function (k) { window.addEventListener(k, off, { once: true, passive: true }); });
  (function step() {
    if (stop) return;
    window.scrollTo(0, y);
    if (Math.abs(window.scrollY - y) > 2 && Date.now() < end) setTimeout(step, 100);
  })();
}
function logout() {
  OUT = true;
  localStorage.removeItem("pw");
  localStorage.removeItem("dk");
  localStorage.removeItem("du");
  localStorage.removeItem("role");
  location.reload();
}

function login() {
  $("lmsg").textContent = "";
  if (LR == "dist") { dvLogin(); return; }
  if (!$("pw").value) { $("lmsg").textContent = "اكتب كلمة المرور"; return; }
  lgBusy(true);
  ROLE = "admin";
  PW = $("pw").value;
  localStorage.setItem("pw", PW);
  localStorage.setItem("role", "admin");
  loadAll();
}
function loadAll() {
  // the distributors are a part of the panel that a Worker without them (or without its migration) does not have:
  // when that list cannot be read, the rest of the panel works as it always did
  var dl = api("/api/admin/distributors").then(function (l) { return l; }, function (e) {
    if (e && (e.message === "401" || e.message === "429")) throw e;
    return null;
  });
  Promise.all([api("/api/admin/servers"), api("/api/admin/devices"), api("/api/admin/config"), dl]).then(function (r) {
    S = r[0].map(function (s) {
      var h = (s.url || "").split(/[\s,;]+/).filter(Boolean);
      while (h.length < 3) h.push("");
      s.hosts = h;
      return s;
    });
    DSL = [];
    DSOK = r[3] != null;
    if (r[3]) dsMerge(r[3]);
    D = [];
    mergeD(r[1]);
    C = r[2];
    MSG = "";
    try {
      var o = JSON.parse(C.message || "");
      if (o && typeof o === "object") { MSG = o.m || ""; } else { MSG = C.message; }
    } catch (e) { MSG = C.message || ""; }
    $("login").style.display = "none";
    $("main").style.display = "block";
    document.body.classList.add("adm");
    var y = placeBack();
    if (linkOpen()) y = 0;
    bkStart();
    tabs();
    draw();
    scrollBack(y);
    badges();
    if (!badges.t) badges.t = setInterval(function () { if (ROLE == "admin" && !document.hidden) badges(); }, 180000);
  }).catch(function (e) {
    if (e && e.message === "401") localStorage.removeItem("pw");
    $("login").style.display = "block";
    $("main").style.display = "none";
    document.body.classList.remove("adm");
    $("lmsg").textContent = e && e.message === "429" ? "محاولات غلط كتير. جرّب بعد ربع ساعة" : e && e.message === "401" ? "كلمة المرور غير صحيحة" : "تعذّر الاتصال بالخادم";
    lgBusy(false);
  });
}

// ---- the packages ------------------------------------------------------------------------------------------
function fS(i, k, lab) {
  return '<label>' + lab + '</label><input type="text" value="' + esc(S[i][k]) + '" oninput="S[' + i + '].' + k + '=this.value">';
}
function countHosts(s) { return s.hosts.filter(function (x) { return x.trim(); }).length; }
function cnt(i) { $("cn" + i).textContent = countHosts(S[i]) + " هوست اتصال"; }

function cardS(s, i) {
  var logo = s.logoUrl ? '<img src="' + esc(s.logoUrl) + '" onerror="this.remove()">' : esc((s.nameEn || "?").charAt(0));
  var off = s.visible === false, open = !!s.open, body = "";
  if (open) {
    var hosts = "";
    s.hosts.forEach(function (h, k) {
      hosts += '<label>' + HN[k] + '</label><input class="mono" type="text" value="' + esc(h) + '" oninput="S[' + i + '].hosts[' + k + ']=this.value;cnt(' + i + ')">';
    });
    body = '<div class="det">' + fS(i, "nameAr", "الاسم بالعربي") + fS(i, "nameEn", "الاسم بالإنجليزي") + fS(i, "logoUrl", "رابط الشعار (https)") + hosts +
      '<div class="row" style="margin-top:10px">' + (s.hosts.length < 5 ? '<button class="btn" onclick="addHost(' + i + ')">+ هوست بديل</button>' : "") +
      '<button class="btn sm" onclick="mv(' + i + ',-1)" title="أعلى">↑</button><button class="btn sm" onclick="mv(' + i + ',1)" title="أسفل">↓</button>' +
      '<button class="btn x" onclick="del(' + i + ')">حذف السيرفر</button></div></div>';
  }
  return '<div class="card srv' + (off ? " soff" : "") + '"><div class="head"><div class="logo">' + logo + '</div>' +
    '<div class="tap" role="button" tabindex="0" aria-expanded="' + (open ? "true" : "false") + '" onclick="tgl(' + i + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();tgl(' + i + ')}">' +
    '<div class="names"><b>' + esc(s.nameEn || s.nameAr || "جديد") + '</b><small>' + (s.nameAr ? esc(s.nameAr) + ' · ' : "") + '<span id="cn' + i + '">' + countHosts(s) + ' هوست اتصال</span></small></div>' +
    '<i class="chev" aria-hidden="true">' + (open ? "⌃" : "⌄") + '</i></div>' +
    '<label class="sw tg"><input type="checkbox" ' + (off ? "" : "checked") + ' onchange="S[' + i + '].visible=this.checked;listS()"> ظاهر</label></div>' + body + '</div>';
}
function listS() {
  var q = Q.toLowerCase(), h = "";
  S.forEach(function (s, i) {
    var hay = (s.nameAr + " " + s.nameEn + " " + s.hosts.join(" ")).toLowerCase();
    if (q && hay.indexOf(q) < 0) return;
    h += cardS(s, i);
  });
  $("slist").innerHTML = h || '<div class="card">لا توجد سيرفرات</div>';
  var c0 = $("scnt0");
  if (c0) c0.textContent = S.length + " سيرفر";
}
function addS() {
  S.push({ id: String(Date.now()), nameAr: "", nameEn: "", logoUrl: "", url: "", visible: true, hosts: ["", "", ""], open: true });
  Q = "";
  $("sq").value = "";
  listS();
  window.scrollTo(0, document.body.scrollHeight);
}
function addHost(i) { S[i].hosts.push(""); listS(); }
function tgl(i) { S[i].open = !S[i].open; listS(); }
function del(i) { if (confirm("حذف هذا السيرفر؟")) { S.splice(i, 1); listS(); } }
function mv(i, d) {
  var j = i + d;
  if (j < 0 || j >= S.length) return;
  var t = S[i]; S[i] = S[j]; S[j] = t;
  listS();
}
function saveS() {
  var out = S.map(function (s) {
    return {
      id: s.id, nameAr: s.nameAr, nameEn: s.nameEn, logoUrl: s.logoUrl,
      url: s.hosts.map(function (x) { return x.trim(); }).filter(Boolean).join(","),
      visible: s.visible !== false
    };
  });
  api("/api/admin/servers", "PUT", out).then(function () { say("تم حفظ السيرفرات"); }).catch(fail);
}

// ---- the devices -------------------------------------------------------------------------------------------
// A device is "active" (works), "stopped" (the seller stopped it), "expired" (its time is over) or "waiting"
// (new, with no trial: it waits for the seller to activate it). The Worker decides the same way.
// Every change of a device is saved at once (the note, the date, the owner, the subscriptions, stop and start): there is
// no "save" button, and a change that the server does not accept is taken back.
var DAY = 86400000;
var DF = "all", DS = "end", DSHOW = 50, DLOAD = 0, ADD = false, BUSY = false, DDF = "", OPTS = false, SELMODE = false;
var SEL = {};
// the owner, 2026-12-13: a drop-down «ترتيب حسب» in sight, like the Shamna panel
var SORTS = [["new", "الترتيب الافتراضي (الأحدث تسجيلاً)"], ["online", "حالة الاتصال (المتصل أولاً)"], ["seen", "آخر ظهور"], ["exp", "تاريخ الانتهاء (الأقرب)"], ["left", "الأيام المتبقية (الأكثر)"], ["dist", "الموزع"], ["mac", "الماك"]];
// the owner, 2026-12-13 (later): «ترتيب حسب» everywhere, for him and for the distributors
var SORTS_EXP = [["gone", "انتهى مؤخراً"]].concat(SORTS);
var SORTS_DV = SORTS.filter(function (x) { return x[0] != "dist"; });
var SRNEW = "new", SREXP = "gone";
function sortSel(id, cur, js, list) {
  return '<div class="sortrow"><label for="' + id + '">ترتيب حسب</label><select id="' + id + '" onchange="' + js + '">' +
    (list || SORTS).map(function (x) { return '<option value="' + x[0] + '"' + (cur == x[0] ? " selected" : "") + '>' + x[1] + '</option>'; }).join("") + '</select></div>';
}
var LENGTHS = [[30, "30 يوم"], [90, "3 أشهر"], [180, "6 أشهر"], [365, "سنة"]];

function newId() { return Math.random().toString(36).slice(2, 8); }
function validMac(m) { return /^[0-9A-F:]{11,17}$/.test(m); }
function kid(m) { return m.replace(/:/g, ""); }
function find(m) {
  for (var i = 0; i < D.length; i++) if (D[i].mac === m) return D[i];
  return null;
}
function drop(m) {
  for (var i = 0; i < D.length; i++) if (D[i].mac === m) { D.splice(i, 1); break; }
  delete SEL[m];
}
function t0(s) { var t = Date.parse(s); return t == t ? t : 0; }

function stOf(d) {
  if (d.active === false) return "stopped";
  var e = Date.parse(d.expiry);
  if (e > Date.now()) return "active";
  return Math.abs(e - Date.parse(d.created)) < 60000 ? "waiting" : "expired";
}
// The free trial, and who activated a device. When the app registers a new device the server gives it `trialDays` whole days, counted from the
// registration to the millisecond (expiry = created + N days, exactly: both are made from the same moment). An activation (the seller's, or a distributor's with points) changes that: it adds
// days to what the trial has (a longer total) or sets the end from the moment of the activation (a time of the seller's own clock: never exactly a
// whole number of days from the registration, not even for a device that he adds by hand).
// So a device has only its trial when its total is a whole number of days that does not pass the longest trial: the one that is set now
// (C.trialDays: the seller's page has it) or 30 days, which is the longest that has been in use. The page asks the server nothing more: it judges
// by the dates of the device, the same for the seller and for every distributor, so that «جديد» and «أجهزة جديدة» agree everywhere.
// (It was "more than 14 days" until the trial became 30 days: every new device then counted as activated, and none was «جديد».)
function trialCap() { return Math.max(30, Number(C && C.trialDays) || 0); }
function activated(d) {
  var g = Date.parse(d.expiry) - Date.parse(d.created), n = Math.round(g / DAY);
  if (g !== g) return false;
  return !(n >= 0 && n <= trialCap() && g === n * DAY);
}
// «جديد»: the app registered it in the last two days and nobody has activated it yet, neither the seller nor a distributor.
function isNew(d) {
  if (Date.now() - Date.parse(d.created) >= 2 * DAY) return false;
  return !activated(d);
}
// «أجهزة جديدة»: what waits for the seller: a device that nobody has activated yet (it has no time at all, or only the free trial)
function isFresh(d) { return d._st == "waiting" || (d._st != "stopped" && isNew(d)); }
// «أجهزتي» (the first card of «الموزعون») has the devices that no distributor owns and that the seller activated for more than two months: the end
// of the device is more than 60 days after the longest free trial, counted from the registration (so a trial, a month or two of activation are not
// enough, three months and more are). The server does not record who activated a device, nor for how long: this is a judgment on its dates.
// Since v35 the server also says "mine": the seller extended the device or gave it a subscription in the panel at least once (the owner,
// 2026-12-09: «اي جهاز اقوم بتمديده او اضافة قائمة ولو حذفتها اضافه الى اجهزتي اذا لم يكن لموزع آخر»); a device that has a
// subscription now counts too (what was done before v35 is not recorded).
function isMine(d) {
  if (d.dist) return false;
  return d.mine === true || d.playlists.length > 0 || Date.parse(d.expiry) - Date.parse(d.created) > (trialCap() + 60) * DAY;
}
function prep(d) {
  d.active = d.active !== false;
  d.key = d.key || "";
  d.note = d.note || "";
  d.dist = d.dist || "";
  d.country = d.country || "";
  d.playlists = d.playlists || [];
  d._st = stOf(d);
  return d;
}
// the list from the server joins the list in the page; a device that is being saved keeps what the page has
function mergeD(list) {
  retLoad();
  var old = {}, i;
  for (i = 0; i < D.length; i++) old[D[i].mac] = D[i];
  var out = [];
  for (i = 0; i < list.length; i++) {
    var n = list[i];
    if (!validMac(n.mac)) continue;
    var o = old[n.mac];
    if (o && o._busy) { o.last_seen = n.last_seen; o.key = n.key || o.key; out.push(o); continue; }
    if (o) { n._open = o._open; n._pick = o._pick; }
    // v50: a list asked for before a save and answered after it would put the old date back: what was just saved stays ~20 s
    if (o && o._kept && Date.now() - o._kept < KEEPMS) {
      n.expiry = o.expiry; n.active = o.active; n.note = o.note; n.dist = o.dist; n.phone = o.phone; n.mine = o.mine || n.mine; n._kept = o._kept;
    }
    out.push(prep(n));
  }
  D = out;
  for (var k in SEL) if (!find(k)) delete SEL[k];
  DLOAD = Date.now();
}

function ago(iso) {
  if (!iso) return "غير مسجّل بعد";
  var s = Math.floor((Date.now() - Date.parse(iso)) / 1000);
  if (!(s >= 0)) s = 0;
  if (s < 120) return "الآن";
  var m = Math.floor(s / 60);
  if (m < 60) return "منذ " + m + " د";
  var h = Math.floor(m / 60);
  if (h < 48) return "منذ " + h + " س";
  return "منذ " + Math.floor(h / 24) + " يوم";
}
function fmt(iso) {
  var t = new Date(iso);
  if (isNaN(t.getTime())) return "—";
  return t.getFullYear() + "-" + p2(t.getMonth() + 1) + "-" + p2(t.getDate()) + " " + p2(t.getHours()) + ":" + p2(t.getMinutes());
}
// v61 «دائم»: his word 2027-01-01, the end is the last day of 2090 (the server and the app need a date). Nothing adds days to such a device.
var EVER = "2090-12-31T23:59:59.000Z";
function everT(t) { return t >= Date.UTC(2089, 0, 1); }
function isEver(d) { return everT(t0(d.expiry)); }
function everD(m) {
  var d = find(m);
  if (!d || isEver(d)) return;
  if (!confirm("تفعيل دائم للجهاز " + (d.note ? d.note + " (" + m + ")" : m) + "؟\nالتطبيق ما بينتهي عنده لسنة 2090. اشتراك القنوات إله مدته لحالها.")) return;
  quick(d, function () { d.expiry = EVER; d.active = true; d._pick = false; }, "تم التفعيل الدائم ✓", { exp: true });
}
function daysLeft(d) { return Math.ceil((Date.parse(d.expiry) - Date.now()) / DAY); }

// ---- connected now, and from which country ---------------------------------------------------------------------
// The app asks the server every 3 minutes while it is in front (every minute when the device waits for the seller), and the server
// writes the time of that question as «آخر ظهور» (at most once a minute). So a device is «متصل الآن» when that time is not older than
// five minutes: a device whose app is closed, in the background or without a line is «غير متصل». The list is read again every
// two minutes while it is on the screen (see keepFresh), so that this is true now and not as of when the page was opened.
var ONLINE = 5 * 60000;
function isOnline(d) {
  var t = Date.parse(d.last_seen);
  return t == t && Date.now() - t < ONLINE;
}
// the country that the server saw the app in (two capital letters, "" when it does not know): its flag and its name in Arabic.
// A browser that has no names of countries shows the code, one that has no flags shows the two letters.
var RN = null;
function placeOf(d) {
  var c = d.country;
  if (!/^[A-Z]{2}$/.test(c || "")) return "";
  var name = c, flag = "";
  try { RN = RN || new Intl.DisplayNames(["ar"], { type: "region" }); name = RN.of(c) || c; } catch (e) { name = c; }
  try { flag = String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65, 0x1F1E6 + c.charCodeAt(1) - 65) + " "; } catch (e) { flag = ""; }
  return '<span class="ctry" title="' + c + '">' + flag + esc(name) + '</span>';
}
// the line of a card: «متصل الآن» or «غير متصل · آخر ظهور منذ …», then the country
function seenOf(d) {
  var p = placeOf(d);
  return (isOnline(d) ? '<span class="dot"></span><b class="lv">متصل الآن</b>'
    : '<span class="dot off"></span>غير متصل · ' + (d.last_seen ? "آخر ظهور " + ago(d.last_seen) : "لم يظهر بعد")) + (p ? " · " + p : "");
}

function pillOf(d, soon) {
  var s = d._st;
  if (s == "active" && isEver(d)) return '<span class="pill">♾ دائم</span>';
  if (s == "active") { var n = daysLeft(d); return '<span class="pill' + (soon && n <= 7 ? " wait" : "") + '">فعّال · ' + n + ' يوم</span>'; }
  if (s == "stopped") return '<span class="pill off">موقوف</span>';
  if (s == "waiting") return '<span class="pill wait">بانتظار التفعيل</span>';
  var gone = Math.floor((Date.now() - Date.parse(d.expiry)) / DAY);
  return '<span class="pill off">منتهٍ' + (gone >= 1 ? " منذ " + gone + " يوم" : "") + '</span>';
}
function metaOf(d) {
  var p = [seenOf(d)];
  if (d._st == "stopped" && Date.parse(d.expiry) > Date.now()) p.push(isEver(d) ? "تفعيل دائم" : "متبقٍ " + daysLeft(d) + " يوم");
  if (d.playlists.length) p.push('<span class="tag stag">' + d.playlists.length + ' اشتراك</span>');
  // the seller sees whose device it is (a distributor's page has only his own devices, and no such field)
  if (ROLE == "admin" && d.dist) p.push('<span class="tag dtag">' + esc(distName(d.dist) || "موزع محذوف") + '</span>');
  if (isNew(d)) p.push('<span class="tag">جديد</span>');
  return p.join(" · ");
}
// the same for the seller's page: whether it is connected now and where from, then what needs a look
// a few model codes said in words (the rest as the device says them)
var MODELS = { "aftsss": "Fire TV Stick", "aftss": "Fire TV Stick", "aftmm": "Fire TV Stick 4K", "aftka": "Fire TV Stick 4K Max", "aftkm": "Fire TV Stick 4K Max", "aftkrt": "Fire TV Stick 4K Max", "aftsso": "Fire TV Stick", "aftt": "Fire TV Stick", "aftmm2": "Fire TV Stick 4K", "aftr": "Fire TV Cube", "aftgazl": "Fire TV Cube" };
function niceModel(m) {
  var t = String(m || "").trim(), k = t.toLowerCase().replace(/^amazon\s+/, "");
  return MODELS[k] ? MODELS[k] : t;
}
function metaA(d) {
  var p = [seenOf(d)];
  if (d._st == "stopped" && Date.parse(d.expiry) > Date.now()) p.push(isEver(d) ? "تفعيل دائم" : "متبقٍ " + daysLeft(d) + " يوم");
  if (d.playlists.length) p.push('<span class="tag stag">' + d.playlists.length + ' اشتراك</span>');
  if (T == TAB_NEW) p.push("سُجّل " + ago(d.created));
  // the subscription that the app says it plays (v34): the package and the user name
  if (d.sub && d.sub.pk) p.push('<span class="tag subtag" title="الاشتراك الذي يعمل عليه">📺 ' + esc(d.sub.pk) + (d.sub.pu ? " · " + esc(d.sub.pu) : "") + '</span>');
  // v36 (apps from build 266): the model of the device and what it plays now
  if (d.sub && d.sub.md) p.push('<span class="tag mdtag" title="نوع الجهاز">📱 ' + esc(niceModel(d.sub.md)) + '</span>');
  var vs = verState(d);
  if (vs) p.push('<span class="tag ' + (vs == "upd" ? "vok" : "vold") + '" title="نسخة التطبيق ' + esc(appVer(d) || "قديمة") + '">' + (vs == "upd" ? "محدّث" : "غير محدّث") + '</span>');
  var nf = fltCount(d.mac);
  if (nf) p.push('<span class="tag vold" title="أعطال لم تقرأها">⚠ ' + nf + '</span>');
  if (d.sub && d.sub.np) p.push('<span class="tag nptag" title="آخر ما شغّله' + (d.sub.npat ? " · " + esc(ago(d.sub.npat)) : "") + '">▶ ' + esc(d.sub.np) + '</span>');
  if (d.msg && d.msg.text) p.push('<span class="tag dtag" title="له رسالة منك">✉ رسالة</span>');
  // inside the list of a distributor every device is his: his name is not said on every card
  if (d.dist && T != TAB_DIST) p.push('<span class="tag dtag">' + esc(distName(d.dist) || "موزع محذوف") + '</span>');
  if (isNew(d) && T != TAB_NEW) p.push('<span class="tag">جديد</span>');
  return p.join(" · ");
}

function pickBox(d) {
  var k = "'" + d.mac + "'";
  var h = '<div class="pick"><span>' + (d._st == "active" ? "تمديد بـ" : "تفعيل لمدة") + '</span>';
  if (isEver(d)) return '<div class="pick"><span>♾ تفعيل هذا الجهاز دائم. لتغييره اختر تاريخ الانتهاء من تفاصيله.</span></div>';
  LENGTHS.forEach(function (x) { h += '<button class="btn" onclick="addDays(' + k + ',' + x[0] + ')">' + x[1] + '</button>'; });
  h += '<button class="btn" onclick="everD(' + k + ')">♾ دائم</button>';
  return h + '</div>';
}
// who owns the device: the seller himself or one of the distributors (their points pay for the activations they make)
function distPick(d) {
  var k = "'" + d.mac + "'";
  return '<label>صاحب الجهاز</label><div class="row" style="align-items:center;justify-content:space-between"><b>' + (d.dist ? esc(distName(d.dist) || "موزع محذوف") : "لي (بدون موزع)") + '</b>' +
    '<button class="btn" onclick="moveOpen([' + k + '])"' + (d._busy ? " disabled" : "") + '>⇄ نقل الجهاز</button></div>';
}
// the details of a device: its subscriptions first (what is asked for most), then the rest
function detailsOf(d) {
  var k = "'" + d.mac + "'", st = d._st, b = d._busy ? " disabled" : "";
  var sbtn = st == "active" ? '<button class="btn stop" onclick="stopD(' + k + ')"' + b + '>إيقاف الجهاز</button>'
    : (st == "stopped" ? '<button class="btn go" onclick="startD(' + k + ')"' + b + '>إعادة تشغيل الجهاز</button>' : "");
  return '<div class="det">' + infoBox(d) + subBlock("a", d) + subNow(d) + msgNow(d) +
    '<label>ملاحظة (اسم الزبون): تُحفظ عند الخروج من الخانة</label><input type="text" value="' + esc(d.note) + '" onchange="saveNote(' + k + ',this.value)">' +
    '<label>انتهاء التفعيل: يُحفظ عند اختيار التاريخ</label><input type="date" value="' + esc((d.expiry || "").slice(0, 10)) + '" onchange="saveExp(' + k + ',this.value)">' +
    (DSOK ? distPick(d) : "") +
    '<div class="dfoot">Device Key: <b class="mono">' + esc(d.key || "—") + '</b> · سُجّل ' + esc(fmt(d.created)) + ' · آخر ظهور: ' + esc(ago(d.last_seen)) + '</div>' +
    '<div class="row" style="margin-top:8px">' + sbtn + '<button class="btn" onclick="pinD(' + k + ')">إعادة تعيين رمز الباقات</button><button class="btn x" onclick="delD(' + k + ')">حذف الجهاز نهائياً</button></div></div>';
}
function cardD(d, extra) {
  var m = d.mac, k = "'" + m + "'", s = d._st, b = d._busy ? " disabled" : "", acts, meta = metaA(d);
  if (s == "active") acts = '<button class="btn" onclick="pickD(' + k + ')"' + b + '>تمديد</button>';
  else if (s == "stopped") acts = '<button class="btn go" onclick="startD(' + k + ')"' + b + '>تفعيل</button>';
  else acts = '<button class="btn go" onclick="pickD(' + k + ')"' + b + '>تفعيل</button>';
  acts += '<button class="btn" onclick="subOpen(\'a\',' + k + ')"' + b + '>+ اشتراك</button>';
  if (msgOk()) acts += '<button class="btn" onclick="msgOpen([' + k + '])"' + b + '>✉ رسالة</button>';
  // the name of the device opens its details (there is no button for that)
  return '<div class="card dev' + (SEL[m] ? " sel" : "") + '" id="dv-' + kid(m) + '"><div class="head">' +
    (SELMODE && selPage() ? '<label class="chk"><input type="checkbox"' + (SEL[m] ? " checked" : "") + ' onchange="selD(' + k + ',this.checked)"></label>' : "") +
    '<div class="tap" role="button" tabindex="0" aria-expanded="' + (d._open ? "true" : "false") + '" onclick="openD(' + k + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openD(' + k + ')}">' +
    '<div class="names"><div class="mac">' + esc(m) + '</div><small>' + (d.note ? esc(d.note) : "بدون ملاحظة") + '</small></div>' + pillOf(d, true) +
    '<i class="chev" aria-hidden="true">' + (d._open ? "⌃" : "⌄") + '</i></div></div>' +
    (RET[m] ? '<div class="meta">' + retLine(m) + '</div>' : "") + (meta ? '<div class="meta">' + meta + '</div>' : "") + (extra ? '<div class="meta">' + extra + '</div>' : "") + '<div class="acts">' + acts + '</div>' +
    (d._pick ? pickBox(d) : "") + (d._open ? detailsOf(d) : "") + '</div>';
}

var CMP = {
  // the customers: who ends first; the ones that work come before the ones that do not
  "end": function (a, b) {
    var r = function (d) { return d._st != "active" ? 2 : (endAt(d) <= Date.now() ? 1 : 0); }, x = r(a), y = r(b);
    return x - y || (x == 0 ? endAt(a) - endAt(b) : endAt(b) - endAt(a)) || t0(b.created) - t0(a.created);
  },
  "new": function (a, b) { return t0(b.created) - t0(a.created); },
  "seen": function (a, b) { return t0(b.last_seen) - t0(a.last_seen); },
  "exp": function (a, b) {
    var x = a._st == "active" ? 0 : 1, y = b._st == "active" ? 0 : 1;
    if (x != y) return x - y;
    return x == 0 ? t0(a.expiry) - t0(b.expiry) : t0(b.expiry) - t0(a.expiry);
  },
  "mac": function (a, b) { return a.mac < b.mac ? -1 : (a.mac > b.mac ? 1 : 0); },
  "online": function (a, b) { return (isOnline(b) ? 1 : 0) - (isOnline(a) ? 1 : 0) || t0(b.last_seen) - t0(a.last_seen); },
  "left": function (a, b) {
    var x = a._st == "active" ? 0 : 1, y = b._st == "active" ? 0 : 1;
    return x - y || t0(b.expiry) - t0(a.expiry);
  },
  "dist": function (a, b) {
    var x = a.dist ? (distName(a.dist) || "~") : "", y = b.dist ? (distName(b.dist) || "~") : "";
    return x < y ? -1 : (x > y ? 1 : t0(b.created) - t0(a.created));
  },
  // «الأجهزة المنتهية»: the one that ended last comes first
  "gone": function (a, b) { return t0(b.expiry) - t0(a.expiry); }
};
// DDF: "" every device, "-" the seller's own, otherwise the id of one distributor
function inOwner(d) { return DDF === "" || (DDF === "-" ? !d.dist : d.dist === DDF); }
// The three pages of devices. «أجهزة جديدة»: the ones that wait to be activated, the newest first. «الأجهزة المنتهية»: the ones whose
// time is over, the last to end first. «كل الأجهزة»: everything, with the chips and «خيارات». A search looks in all the devices
// (what the page shows, and the chip and the distributor that were chosen, are put aside while one is typed).
function viewD() {
  var toks = qTokens(DQ), out = [], f = T == TAB_NEW ? "fresh" : (T == TAB_EXP ? "expired" : DF), g = T == TAB_GONE ? goneMap() : null;
  for (var i = 0; i < D.length; i++) {
    var d = D[i];
    if (toks.length) { if (!devMatch(d, toks, true)) continue; }
    else if (g) { if (GOF == "away" ? !isAway(d) : !g[d.mac]) continue; }
    else if (!passFilter(d, f) || (T == TAB_DEV && !inOwner(d))) continue;
    out.push(d);
  }
  if (g) return out.sort(CMP.seen);
  return out.sort(T == TAB_NEW ? CMP[SRNEW] : (T == TAB_EXP ? CMP[SREXP] : CMP[DS]));
}
// v49: «أخدوا تجربة واختفوا» (the owner, 2026-12-17). Android does not say that an app was removed, so it is told by «آخر ظهور»: "try" had a
// trial, has no subscription since, and did not open the app for two days; "away" is everybody who did not open it for a week.
var GOF = "try";
function seenAgo(d) { return Date.now() - (t0(d.last_seen) || t0(d.created)); }
function isAway(d) { return seenAgo(d) >= 7 * DAY; }
function goneMap() {
  var tr = {}, o = {};
  TR.forEach(function (x) { if (x.status == "done") tr[x.mac] = Math.max(tr[x.mac] || 0, t0(x.done || x.created)); });
  D.forEach(function (d) {
    var e = subEnd(d), si = d.sub && d.sub.since ? t0(d.sub.since) : 0, t = tr[d.mac] || 0;
    // a subscription that ends within 50 hours of the first time it was seen is a trial (the same rule as the Worker's messages)
    if (!t && e && si && e - si <= 50 * 3600000) t = si;
    if (!t && (d.playlists.some(function (p) { return p.name == "تجربة"; }) || (d.msg && /باقة تجريبية|تجربتك المجانية/.test(d.msg.text || "")))) t = t0(d.created);
    if (t && seenAgo(d) >= 2 * DAY && !(e > Date.now()) && !(e > t + 4 * DAY)) o[d.mac] = t;
  });
  return o;
}
function rowG(d) {
  var k = "'" + d.mac + "'", s = [esc(srvOf(d)), d.dist ? "<u>" + esc(distName(d.dist) || "موزع محذوف") + "</u>" : "", placeOf(d)].filter(Boolean).join(" · ");
  return '<div class="cu gr' + (SEL[d.mac] ? " sel" : "") + '" id="dv-' + kid(d.mac) + '">' +
    (SELMODE ? '<label class="chk"><input type="checkbox"' + (SEL[d.mac] ? " checked" : "") + ' onchange="selD(' + k + ',this.checked)"></label>' : "") +
    '<button type="button" class="cub" onclick="openOne(' + k + ')">' + avaOf(d) + '<span class="cun"><b' + (d.note ? "" : ' class="mono"') + '>' + esc(d.note || d.mac) + '</b><small>' + s + '</small><small class="grs">' + (d.last_seen ? "آخر ظهور " + esc(ago(d.last_seen)) : "لم يظهر بعد") + '</small></span></button>' +
    (waPhone(d) ? '<button type="button" class="btn go sm" onclick="waOpen(' + k + ',\'back\')">واتساب</button>' : '<button type="button" class="btn sm grn" onclick="openOne(' + k + ')">أضف رقم</button>') + '</div>';
}
// «ينتهي قريباً»: it works and its time ends within a week
var SOON = 7 * DAY;
function isSoon(d) { var l = endAt(d) - Date.now(); return d._st == "active" && l > 0 && l <= SOON; }
function counts() {
  var c = countsOf(D);
  c.soon = 0; c.two = 0; c.over = 0; c.fresh = 0;
  D.forEach(function (d) { if (isSoon(d)) c.soon++; if (isTwo(d)) c.two++; if (isOver(d)) c.over++; if (isFresh(d)) c.fresh++; });
  return c;
}
// the filters of the seller's list: the chips (the same one is highlighted until another is chosen), and the rarer ones in «خيارات»
var ACHIPS = [["all", "الكل"], ["online", "متصل الآن"], ["soon", "ينتهي قريباً"], ["over", "خلص اشتراكه"], ["expired", "منتهٍ"], ["active", "فعّال"], ["waiting", "بانتظار التفعيل"]];
var AMORE = [["two", "خلال يومين"], ["stopped", "موقوف"], ["new", "جديد"], ["subs", "لها اشتراك"], ["upd", "محدّث"], ["old", "غير محدّث"]];
function chipBtn(c, cn, q) {
  return '<button class="chip' + (!q && DF == c[0] ? " on" : "") + (q ? " dim" : "") + '" onclick="DQ=\'\';$(\'dq\').value=\'\';DF=\'' + c[0] + '\';DSHOW=50;listD()">' + c[1] + ' <b>' + cn[c[0]] + '</b></button>';
}

// the devices of one distributor only (shown when there are distributors)
function ownerSel() {
  if (!DSOK || !DSL.length) return "";
  var o = '<option value=""' + (DDF === "" ? " selected" : "") + '>كل الأجهزة</option><option value="-"' + (DDF === "-" ? " selected" : "") + '>أجهزتي بدون موزع</option>';
  DSL.forEach(function (x) { o += '<option value="' + esc(x.id) + '"' + (DDF === x.id ? " selected" : "") + '>' + esc(x.name) + '</option>'; });
  return '<label>أجهزة موزع معيّن</label><select id="dd" onchange="DDF=this.value;DSHOW=50;listD()" style="width:100%">' + o + '</select>';
}
// the rarely used things are behind "خيارات": the order, one distributor's devices, the selection of many, the refresh
function optsBox() {
  var so = SORTS.map(function (x) { return '<option value="' + x[0] + '"' + (DS == x[0] ? " selected" : "") + '>' + x[1] + '</option>'; }).join("");
  return '<div class="card opts"><label>حالات أخرى</label><div class="chips wrap">' + AMORE.map(function (c) { return chipBtn(c, counts(), DQ.trim()); }).join("") + '</div>' + ownerSel() +
    '<div class="row" style="margin-top:10px"><button class="btn' + (SELMODE ? " pri" : "") + '" onclick="toggleSel()">' + (SELMODE ? "إنهاء التحديد" : "تحديد عدة أجهزة") + '</button>' +
    '<button class="btn" id="dref" onclick="reloadD()">↻ تحديث القائمة</button></div>' +
    '<small class="hint">آخر تحديث للقائمة ' + p2(new Date(DLOAD).getHours()) + ":" + p2(new Date(DLOAD).getMinutes()) + '</small></div>';
}
function rD() {
  $("view").innerHTML = '<div class="bar"><input type="text" id="dq" placeholder="ابحث: اسم، رقم واتساب، ماك، مستخدم..." value="' + esc(DQ) + '" oninput="DQ=this.value;DSHOW=50;listD()">' +
    '<button class="btn pri sm" onclick="toggleAdd()">+ جهاز</button></div>' +
    '<div id="dadd">' + (ADD ? addForm() : "") + '</div>' +
    (T == TAB_DEV ? sortSel("ds", DS, "DS=this.value;DSHOW=50;listD()", [["end", "الأقرب انتهاءً"]].concat(SORTS)) :
      T == TAB_NEW ? sortSel("ds", SRNEW, "SRNEW=this.value;DSHOW=50;listD()") :
      T == TAB_EXP ? sortSel("ds", SREXP, "SREXP=this.value;DSHOW=50;listD()", SORTS_EXP) : "") +
    (T == TAB_NEW ? '<div id="usage">' + usageBox() + '</div>' : "") +
    '<div id="dwhere"></div><div class="chips" id="dchips"></div><div id="dinfo"></div><div id="dopts"></div><div id="dlist"></div><div id="dmore"></div>';
  listD();
}
function listD() {
  if (T == TAB_ONE) { rOne(); return; }
  if (!$("dlist")) return;
  var q = DQ.trim(), v = viewD(), cn = counts(), n = Math.min(v.length, DSHOW), h = "", i, all = v.length > 0;
  // only «كل الأجهزة» has the chips, «خيارات» and the selection; the other two pages are one list each
  var full = T == TAB_DEV, more = "";
  AMORE.forEach(function (c) { if (DF == c[0]) more = c[1]; });
  $("dchips").innerHTML = full ? ACHIPS.filter(function (c) { return c[0] != "waiting" || cn.waiting || DF == "waiting"; }).map(function (c) { return chipBtn(c, cn, q); }).join("") : "";
  if (T == TAB_GONE) {
    var gm = goneMap(), gn = 0, ga = D.filter(isAway).length, gk;
    for (gk in gm) gn++;
    $("dchips").innerHTML = [["try", "🎬 أخدوا تجربة", gn], ["away", "غايبين من أسبوع", ga]].map(function (c) {
      return '<button type="button" class="chip' + (!q && GOF == c[0] ? " on" : "") + '" onclick="DQ=\'\';$(\'dq\').value=\'\';GOF=\'' + c[0] + '\';SEL={};DSHOW=50;listD()">' + c[1] + ' <b>' + c[2] + '</b></button>';
    }).join("");
  }
  for (i = 0; i < v.length; i++) if (!SEL[v[i].mac]) { all = false; break; }
  var selb = v.length || SELMODE ? '<button class="btn selb" onclick="selBtn()">' + (SELMODE ? "إلغاء التحديد" : "تحديد الكل") + '</button>' : "";
  $("dinfo").innerHTML = '<div class="selrow"><span>' + (q ? "نتائج البحث في كل الأجهزة: " + v.length : (full && more ? more + ": " : "") + (v.length > n ? "عرض " + n + " من " + v.length : v.length + " جهاز")) + '</span>' +
    '<span class="selact">' + selb + (full ? '<button class="lnk" onclick="OPTS=!OPTS;listD()">خيارات ' + (OPTS ? "⌃" : "⌄") + '</button>' : '<button class="lnk" onclick="reloadD()">↻ تحديث</button>') + '</span></div>' +
    (SELMODE && v.length ? '<div class="selrow"><label class="sw"><input type="checkbox" id="sall"' + (all ? " checked" : "") + ' onchange="selAll(this.checked)"> تحديد الكل (' + v.length + ')</label></div>' : "");
  $("dopts").innerHTML = full && OPTS ? optsBox() : "";
  whereAsk(q);
  for (i = 0; i < n; i++) h += T == TAB_GONE ? rowG(v[i]) : full ? rowD(v[i]) : cardD(v[i]);
  if (T == TAB_GONE && h) h = '<small class="hint grh">' + (GOF == "away" && !q ? "ما فتحوا التطبيق من أسبوع وأكثر. انتبه: ممكن يكون بينهم زبون دافع." : "أخدوا تجربة، وما اشتركوا، وما فتحوا التطبيق من يومين وأكثر.") + '</small>' + h;
  if ((full || T == TAB_GONE) && h) h = '<section class="list">' + h + '</section>';
  if (!h) {
    // a MAC that is not there: it can be added from here
    var mac = q ? normMac(q) : "";
    h = '<div class="card">' + (q ? "لا توجد نتائج" : (T == TAB_NEW ? "لا توجد أجهزة جديدة الآن." : (T == TAB_GONE ? "لا يوجد أحد هنا الآن 👍" : T == TAB_EXP ? "لا توجد أجهزة منتهية." : (D.length ? "لا توجد نتائج" : "لا توجد أجهزة بعد.")))) +
      (mac ? '<div class="row" style="margin-top:8px"><button class="btn go" onclick="toggleAdd(\'' + mac + '\',true)">+ إضافة الجهاز ' + mac + '</button></div>' : "") + '</div>';
  }
  $("dlist").innerHTML = h;
  $("dmore").innerHTML = v.length > n ? '<button class="btn" style="width:100%;margin-bottom:12px" onclick="DSHOW+=50;listD()">عرض المزيد (' + (v.length - n) + ')</button>' : "";
  bulkBar();
}
// the list that is on the screen, drawn again: the devices (on their three pages), or the distributors with their devices
function viewRedraw() { if (T == TAB_ONE) rOne(); else if (T == TAB_HOME) rHome(); else if (isDevPage()) listD(); else if (T == TAB_DIST) dsDraw(); }

// what the lists show of the devices, as one text (to see whether a refresh brought anything)
function sigD() {
  return D.map(function (d) { return [d.mac, d.expiry, d.active, d.note, d.dist, d.mine ? 1 : 0, d.playlists.length, d._busy ? 1 : 0, isOnline(d) ? 1 : 0, d.country, d.phone || "", d.sub ? d.sub.pk + "/" + d.sub.pu + "/" + d.sub.pe : "", d.msg ? d.msg.id : ""].join("|"); }).join("\n");
}
function reloadD(quiet) {
  var b = $("dref");
  if (b) b.disabled = true;
  return api("/api/admin/devices").then(function (list) {
    var s0 = sigD();
    mergeD(list);
    if (!quiet || sigD() !== s0) viewRedraw();
    if (b) b.disabled = false;
    if (!quiet) say("تم التحديث");
  }).catch(function (e) {
    if (b) b.disabled = false;
    if (!quiet) fail(e);
  });
}
// coming back to the page after a while (from WhatsApp, say): the list is brought up to date by itself
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && PW && !typing() && (isDevPage() || T == TAB_DIST || T == TAB_HOME || T == TAB_ONE) && DLOAD && Date.now() - DLOAD > 60000 && !BUSY) reloadD(true);
});

// what is sent for a device: the note and "active" always, the date or the owner only when that is what changed (so that
// a date that a distributor has just changed is not written over by an old one)
function body(d, send) {
  var o = { mac: d.mac, active: d.active !== false, note: (d.note || "").trim() };
  if (send && send.exp) o.expiry = d.expiry;
  if (send && send.dist) o.dist = d.dist || null;
  if (send && send.phone) o.phone = d.phone || "";
  return o;
}
// one change of a device, saved at once; when the server does not accept it, the change is taken back
var KEEPMS = 20000;
function quick(d, change, msg, send, then) {
  // v50: a tap while the device (or a selection) is being saved is not lost without a word
  if (BUSY) { say("لحظة، عم يحفظ..."); return; }
  // (not queued: a double tap must not extend twice)
  if (d._busy) { say("لحظة، عم يحفظ..."); return; }
  var o = { expiry: d.expiry, active: d.active, note: d.note, dist: d.dist, phone: d.phone };
  change();
  d._busy = true; d._pick = false; d._st = stOf(d);
  viewRedraw();
  api("/api/admin/devices", "PUT", body(d, send)).then(function () {
    // a later end: the server marks the device as the seller's (v35); the list here knows it at once
    if (send && send.exp && t0(d.expiry) > t0(o.expiry)) d.mine = true;
    d._busy = false; d._kept = Date.now(); viewRedraw(); say(typeof msg == "function" ? msg() : msg);
    if (then) then();
  }).catch(function (e) {
    d.expiry = o.expiry; d.active = o.active; d.note = o.note; d.dist = o.dist; d.phone = o.phone;
    d._busy = false; d._st = stOf(d); viewRedraw(); fail(e);
  });
}
function pickD(m) {
  var d = find(m);
  if (!d) return;
  d._pick = !d._pick;
  viewRedraw();
  if (d._pick) bk(function () { return (find(m) || {})._pick; }, function () { find(m)._pick = false; viewRedraw(); });
}
function openD(m) {
  var d = find(m);
  if (!d) return;
  d._open = !d._open;
  viewRedraw();
  if (d._open) bk(function () { return (find(m) || {})._open; }, function () { find(m)._open = false; viewRedraw(); });
}
function stopD(m) {
  var d = find(m);
  if (!d || !confirm("إيقاف الجهاز " + m + (d.note ? " (" + d.note + ")" : "") + " ؟")) return;
  quick(d, function () { d.active = false; }, "تم إيقاف الجهاز", {});
}
function startD(m) {
  var d = find(m);
  if (!d) return;
  if (Date.parse(d.expiry) > Date.now()) quick(d, function () { d.active = true; }, "تم تفعيل الجهاز", {});
  else pickD(m);
}
function addDays(m, n) {
  var d = find(m);
  if (!d) return;
  if (isEver(d)) { say("تفعيل هذا الجهاز دائم"); return; }
  quick(d, function () {
    d.expiry = new Date(Math.max(Date.now(), t0(d.expiry)) + n * DAY).toISOString();
    d.active = true;
  }, function () { return "تم التفعيل حتى " + d.expiry.slice(0, 10); }, { exp: true });
}

// the details of a device: each field is saved when it is left
function saveNote(m, v) {
  var d = find(m);
  if (!d) return;
  v = v.trim();
  var was = d.note || "";
  if (v === was.trim()) return;
  if (d._busy) { say("الجهاز قيد الحفظ، أعد المحاولة بعد لحظة"); viewRedraw(); return; }
  d.note = v;
  api("/api/admin/devices", "PUT", body(d, {})).then(function () {
    say("تم حفظ الاسم");
    // the name on the card; the rest of the card stays as it is (what is typed in it is not wiped)
    var s = document.querySelector("#dv-" + kid(m) + " .names small, #sd-" + kid(m) + " .names small");
    if (s) s.textContent = v || "بدون ملاحظة";
  }).catch(function (e) {
    d.note = was;
    viewRedraw();
    fail(e);
  });
}
function saveExp(m, v) {
  var d = find(m);
  if (!d || !v) return;
  var iso = v + "T23:59:59.000Z";
  if (iso === d.expiry) return;
  quick(d, function () { d.expiry = iso; }, "تم تغيير تاريخ الانتهاء", { exp: true });
}
// ---- «الأجهزة المنقولة» (v45 + Worker v56): which device went from whom to whom, newest first; only in the seller's panel ----
var MV = null, MVQ = "", MVF = "all", MVN = 50;
var MVH = { admin: "نقلته أنت", code: "انضم برمز الموزع أو رابطه", dist: "أضافه الموزع", gone: "حُذف الموزع" };
function rMov() {
  MVN = 50;
  $("view").innerHTML = '<div class="srch"><input type="text" id="mvq" value="' + esc(MVQ) + '" placeholder="ابحث: اسم، ماك، موزع..." oninput="MVQ=this.value;MVN=50;listMov()"></div>' +
    '<div class="chips" id="mvch"></div><div id="mvlist"><div class="card"><small class="hint">جارٍ التحميل...</small></div></div>';
  if (MV) listMov();
  api("/api/admin/moves").then(function (l) { MV = Array.isArray(l) ? l : []; if (T == TAB_MOV) listMov(); }).catch(function (e) {
    if (T == TAB_MOV) $("mvlist").innerHTML = '<div class="card"><small class="hint">' + (e && e.message === "404" ? "هذه الصفحة تعمل بعد تحديث الخادم." : "تعذّر الاتصال بالخادم") + '</small></div>';
  });
}
function mvWho(id, name) { return id ? (dsFind(id) ? dLabel(dsFind(id)) : name || "موزع محذوف") : "أنا"; }
function listMov() {
  if (!MV || !$("mvlist")) return;
  var q = MVQ.trim().toLowerCase(), n = function (f) { return MV.filter(function (x) { return f == "all" || (f == "admin" ? x.how == "admin" : x.how != "admin"); }); };
  $("mvch").innerHTML = [["all", "الكل"], ["admin", "نقلتها أنا"], ["self", "انتقلت وحدها"]].map(function (c) {
    return '<button type="button" class="chip' + (MVF == c[0] ? " on" : "") + '" onclick="MVF=\'' + c[0] + '\';MVN=50;listMov()">' + c[1] + ' <b>' + n(c[0]).length + '</b></button>';
  }).join("");
  var l = n(MVF).filter(function (x) { return !q || [x.mac, x.note, mvWho(x.src, x.sname), mvWho(x.dst, x.dname)].join(" ").toLowerCase().indexOf(q) >= 0; });
  var seen = {};
  ISV.mv = l.filter(function (x) { if (!x.here || seen[x.mac]) return false; seen[x.mac] = 1; return true; }).map(function (x) { return x.mac; });
  $("mvch").insertAdjacentHTML("afterend", '<div class="ishead" id="mvhead">' + isHead("mv") + '</div>');
  var oh = document.querySelectorAll(".ishead"); if (oh.length > 1) oh[1].remove();
  $("mvlist").innerHTML = l.length ? '<section class="list">' + l.slice(0, MVN).map(function (x) {
    var row = '<span class="mvt"><b' + (x.note ? "" : ' class="mono"') + '>' + esc(x.note || x.mac) + '</b><small>' + esc(fmt(x.ts)) + '</small></span>' + (x.note ? '<small class="mono mvm">' + esc(x.mac) + '</small>' : "") +
      '<span class="mvw"><i>من</i><b>' + esc(mvWho(x.src, x.sname)) + '</b><i>إلى</i><b class="to">' + esc(mvWho(x.dst, x.dname)) + '</b></span><small>' + (MVH[x.how] || "") + (x.here ? "" : " · الجهاز محذوف") + '</small>';
    if (IS.k == "mv" && x.here) return '<div class="mvsel' + (IS.ids[x.mac] ? " sel" : "") + '">' + isChk("mv", x.mac) + '<button type="button" class="mvr" onclick="openOne(\'' + esc(x.mac) + '\')">' + row + '</button></div>';
    return x.here ? '<button type="button" class="mvr" onclick="openOne(\'' + esc(x.mac) + '\')">' + row + '</button>' : '<div class="mvr">' + row + '</div>';
  }).join("") + '</section>' + (l.length > MVN ? '<button class="btn" style="width:100%;margin-bottom:12px" onclick="MVN+=50;listMov()">عرض المزيد (' + (l.length - MVN) + ')</button>' : "")
    : '<div class="card"><small class="hint">' + (MV.length ? "لا توجد نتائج" : "لا توجد أجهزة منقولة بعد. من الآن يُسجَّل هنا كل جهاز ينتقل.") + '</small></div>';
}
// «نقل الجهاز» (one or a selection): from a distributor to another, or back to the seller. Chosen first, then confirmed.
var MVM = [], MVT = null;
function moveOpen(ms) {
  MVM = ms.filter(function (m) { return find(m); }); MVT = null;
  if (!MVM.length || BUSY) return;
  var one = MVM.length == 1 ? find(MVM[0]) : null;
  var opt = function (id, name, sub) {
    var now = one && (one.dist || "") === id;
    return '<button type="button" class="btn mvo" data-id="' + esc(id) + '"' + (now ? " disabled" : "") + ' onclick="movePick(this)"><b>' + esc(name) + '</b>' + (now ? " <small>(عنده الآن)</small>" : (sub ? " <small>" + sub + "</small>" : "")) + '</button>';
  };
  modal('<h3 style="margin:0 0 6px">⇄ نقل ' + (one ? "الجهاز" : MVM.length + " جهاز") + '</h3>' +
    (one ? '<div class="meta"><b class="mono">' + esc(one.mac) + '</b>' + (one.note ? " · " + esc(one.note) : "") + '</div>' : "") +
    '<div class="mvl">' + opt("", "لي (بدون موزع)") + DSL.map(function (x) { return opt(x.id, dLabel(x), x.active ? "" : "معطّل"); }).join("") + '</div>' +
    '<div class="meta">يتغير رقم الواتساب في الباركود عند الزبون لوحده. النقاط التي دفعها الموزع السابق لا ترجع لوحدها.</div>' +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn pri" id="mvgo" disabled onclick="moveRun()">نقل</button></div>');
}
function movePick(b) {
  var l = document.querySelectorAll(".mvo"), i;
  for (i = 0; i < l.length; i++) l[i].classList.toggle("on", l[i] === b);
  MVT = b.getAttribute("data-id"); $("mvgo").disabled = false;
}
function moveSel() {
  var ms = [], k;
  for (k in SEL) if (find(k)) ms.push(k);
  moveOpen(ms);
}
function moveRun() {
  if (MVT === null || BUSY) return;
  var to = MVT, ms = MVM.filter(function (m) { return (find(m) || {}).dist !== to; }), i = 0, done = 0, okN = 0, running = 0;
  closeModal();
  if (!ms.length) { say("هذه الأجهزة عنده أصلاً"); return; }
  BUSY = true; bulkBar();
  function finish() {
    BUSY = false;
    var left = 0, j;
    for (j in SEL) left++;
    if (!left) SELMODE = false;
    viewRedraw(); bulkBar(); dsReload(true);
    say(okN == ms.length ? "تم النقل إلى: " + (to ? distName(to) : "لي") : "تم نقل " + okN + " من " + ms.length + "، جرّب الباقي مرة ثانية");
  }
  function next() {
    while (running < 6 && i < ms.length) {
      running++;
      (function (d) {
        api("/api/admin/devices", "PUT", { mac: d.mac, active: d.active !== false, note: (d.note || "").trim(), dist: to || null }).then(function () {
          d.dist = to; delete SEL[d.mac]; okN++;
        }, function () {}).then(function () { running--; done++; if (done == ms.length) finish(); else next(); });
      })(find(ms[i++]));
    }
  }
  next();
}
// Deleting a device asks first, in a box of the page (not the dialog of the browser). A device that has time left (somebody uses
// it, or has paid for it) is said to be so, with the days that it has.
function delD(m) {
  var d = find(m);
  if (!d) return;
  var live = Date.parse(d.expiry) > Date.now();
  modal('<h3 style="margin:0 0 6px">حذف الجهاز؟</h3>' +
    '<div class="meta" style="margin-top:0"><span class="mono">' + esc(m) + '</span>' + (d.note ? " · " + esc(d.note) : "") + (d.dist ? " · الموزع: " + esc(distName(d.dist) || "موزع محذوف") : "") + '</div>' +
    (live ? '<div class="warn">هذا الجهاز ' + (d.active === false ? "موقوف" : "مفعّل") + ' ومتبقٍ له <b>' + (isEver(d) ? "تفعيل دائم" : daysLeft(d) + " يوم") + '</b>. إن حذفته توقف عند الزبون فوراً.</div>' : "") +
    '<div class="meta">يُمحى كل ما عليه (الملاحظة والاشتراكات) ولا يمكن التراجع. إن فتح التطبيق من جديد يُسجَّل كجهاز جديد.</div>' +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn pri" id="delgo" onclick="delGo(\'' + m + '\')">نعم، احذف الجهاز</button></div>');
}
// The customer forgot the code of his hidden packages. The code lives in his app: the app clears it at its next question to the
// panel (within minutes, at once when it is opened), and the customer makes a new one. What he hid stays hidden. Asks first,
// in a box of the page. The box and the request are the same for a distributor (dvPin, in dist.js), only the address differs.
function pinBox(m, note, go) {
  modal('<h3 style="margin:0 0 6px">إعادة تعيين رمز الباقات؟</h3>' +
    '<div class="meta" style="margin-top:0"><span class="mono">' + esc(m) + '</span>' + (note ? " · " + esc(note) : "") + '</div>' +
    '<div class="meta">يُمسح الرمز من جهاز الزبون خلال دقائق من أول اتصال له بالإنترنت، ثم يضع الزبون رمزاً جديداً حين يخفي شيئاً. الباقات التي أخفاها تبقى مخفية.</div>' +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn pri" id="pingo" onclick="' + go + '(\'' + m + '\')">نعم، أعد التعيين</button></div>');
}
function pinD(m) {
  var d = find(m);
  if (d) pinBox(m, d.note, "pinGo");
}
function pinGo(m) {
  closeModal();
  if (!find(m)) return;
  api("/api/admin/pinreset", "PUT", { mac: m }).then(function () {
    say("تم: يُمسح الرمز من جهاز الزبون خلال دقائق");
  }).catch(fail);
}
function delGo(m) {
  closeModal();
  if (!find(m)) return;
  api("/api/admin/devices?mac=" + encodeURIComponent(m), "DELETE").then(function () {
    drop(m); viewRedraw(); say("تم حذف الجهاز");
    if (T == TAB_DIST) dsReload(true);
  }).catch(fail);
}

// a device added by hand: the seller knows the MAC of the customer before the customer opens the app
function normMac(s) {
  var t = String(s || "").trim();
  if (!/^[0-9a-f]{2}([:\-. ]?[0-9a-f]{2}){5}$/i.test(t)) return "";
  return t.toUpperCase().replace(/[^0-9A-F]/g, "").match(/.{2}/g).join(":");
}
function addForm(pre) {
  var o = LENGTHS.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join("") + '<option value="ever">دائم (2090)</option>';
  return '<div class="card"><label>الماك (12 خانة، بالنقطتين أو بدونهما)</label>' +
    '<input class="mono" type="text" id="nm" placeholder="AA:BB:CC:DD:EE:FF" value="' + esc(pre || "") + '" autocapitalize="characters" autocomplete="off">' +
    '<label>اسم الزبون (اختياري)</label><input type="text" id="nn">' +
    '<label>مدة التفعيل</label><select id="nd">' + o + '</select>' +
    '<div class="row" style="margin-top:10px"><button class="btn pri" onclick="addDev()">إضافة</button><button class="btn" onclick="toggleAdd()">إلغاء</button></div></div>';
}
function toggleAdd(pre, force) {
  ADD = force ? true : !ADD;
  $("dadd").innerHTML = ADD ? addForm(pre) : "";
  if (ADD) $("nm").focus();
  if (ADD) bk(function () { return ADD && !!$("nm"); }, function () { toggleAdd(); });
}
function addDev() {
  var m = normMac($("nm").value);
  if (!m) { say("الماك غير صحيح: 12 خانة من 0-9 و A-F"); return; }
  if (find(m)) {
    DQ = m; DF = "all"; DSHOW = 50; ADD = false; rD();
    say("هذا الجهاز موجود، هذه بطاقته");
    return;
  }
  var exp = $("nd").value == "ever" ? EVER : new Date(Date.now() + (Number($("nd").value) || 30) * DAY).toISOString();
  api("/api/admin/devices", "PUT", { mac: m, expiry: exp, active: true, note: $("nn").value.trim().slice(0, 500) }).then(function () {
    DQ = m; DF = "all"; DSHOW = 50; ADD = false;
    return api("/api/admin/devices").then(function (list) { mergeD(list); if (isDevPage()) rD(); say("تمت إضافة الجهاز وتفعيله"); });
  }).catch(fail);
}


// ---- v50: «تحديد الكل» on the other lists (the owner, 2026-12-20: «زر تحديد الكل بكل خانة»): trial requests, site requests, faults,
// ratings and moved devices. One selection at a time: IS.k = which list, IS.ids = the chosen ones; ISV = what each list shows now.
var IS = { k: "", ids: {} }, ISV = {};
var ISP = { rq: TAB_TRY, fl: TAB_FLT, fb: TAB_FB, mv: TAB_MOV };
var ISDRAW = { rq: function () { listReq(); }, fl: function () { listFlt(); }, fb: function () { listFb(); }, mv: function () { listMov(); } };
function isN() { var n = 0, k; for (k in IS.ids) n++; return n; }
function isEnd() { IS = { k: "", ids: {} }; }
function isHead(k) {
  var v = ISV[k] || [], on = IS.k == k;
  if (!v.length && !on) return "";
  return '<div class="selrow"><span>' + (on ? "محدد: " + isN() + " من " + v.length : v.length + (k == "mv" ? " جهاز" : "")) + '</span>' +
    '<button type="button" class="btn selb' + (on ? " pri" : "") + '" onclick="isAll(\'' + k + '\')">' + (on ? "إلغاء التحديد" : "تحديد الكل") + '</button></div>';
}
function isChk(k, id) {
  return IS.k == k ? '<label class="chk" onclick="event.stopPropagation()"><input type="checkbox"' + (IS.ids[id] ? " checked" : "") + ' onchange="isPick(\'' + k + '\',\'' + id + '\',this.checked)"></label>' : "";
}
function isAll(k) {
  if (IS.k == k) { isEnd(); ISDRAW[k](); bulkBar(); return; }
  IS = { k: k, ids: {} };
  (ISV[k] || []).forEach(function (id) { IS.ids[id] = 1; });
  bk(function () { return IS.k == k; }, function () { isEnd(); if (T == ISP[k]) ISDRAW[k](); bulkBar(); });
  ISDRAW[k](); bulkBar();
}
function isPick(k, id, on) { if (IS.k != k) return; if (on) IS.ids[id] = 1; else delete IS.ids[id]; var h = document.querySelector(".ishead"); if (h) h.innerHTML = isHead(k); bulkBar(); }
var ISACT = {
  // (no «تمّت» here: a done request starts the automatic end-of-trial messages of Worker v48, so only a real trial marks it)
  // app requests: رفض / حذف (no bulk «تمّت»: it would start the trial-end messages); site requests: تم التواصل / تم ✓
  rq: [["no", "رفض", "", "t"], ["contacted", "تم التواصل", "", "w"], ["done", "تم ✓", "go", "w"], ["del", "حذف", "x", "t"]],
  fl: [["copy", "📋 نسخ", ""], ["del", "مسح", "x"]],
  fb: [["seen", "✓ تمت القراءة", ""], ["del", "حذف", "x"]],
  mv: [["msg", "✉ رسالة", ""], ["move", "⇄ نقل", ""]]
};
function isBar() {
  var e = $("bulk"), n = isN(), on = IS.k && ISP[IS.k] == T && n > 0;
  document.body.classList.toggle("hasbulk", !!on);
  e.style.display = on ? "flex" : "none";
  var sub = function (a) { return a[3] ? Object.keys(IS.ids).filter(function (id) { return id.charAt(0) == a[3]; }).length : n; };
  e.innerHTML = on ? '<b>محدد: ' + n + '</b>' + ISACT[IS.k].filter(function (a) { return sub(a) > 0; }).filter(function (a) { return IS.k != "mv" || a[0] != "msg" || msgOk(); }).filter(function (a) { return IS.k != "mv" || a[0] != "move" || (DSOK && DSL.length); }).map(function (a) {
    return '<button class="btn ' + a[2] + '" onclick="isRun(\'' + a[0] + '\')"' + (BUSY ? " disabled" : "") + '>' + a[1] + (a[3] && sub(a) < n ? " (" + sub(a) + ")" : "") + '</button>';
  }).join("") + '<button class="btn" onclick="isAll(\'' + IS.k + '\')">إلغاء</button>' : "";
}
function isRun(a) {
  var k = IS.k, ids = Object.keys(IS.ids), all0 = ids.slice(), act = (ISACT[k] || []).filter(function (x) { return x[0] == a; })[0];
  if (act && act[3]) ids = ids.filter(function (id) { return id.charAt(0) == act[3]; });
  if (!ids.length || BUSY) return;
  if (k == "mv") {
    var ms = ids.filter(function (m) { return find(m); });
    if (!ms.length) { say("هذه الأجهزة محذوفة"); return; }
    if (a == "msg") msgOpen(ms); else moveOpen(ms);
    return;
  }
  if (k == "fl" && a == "copy") {
    copyText(ids.map(function (id) { var f = flOf(id); return f ? f.mac + " · " + (FLK[f.kind] || f.kind) + (f.n > 1 ? " ×" + f.n : "") + (f.text ? " · " + f.text : "") + " · " + fmt(f.created) : ""; }).filter(Boolean).join("\n"));
    return;
  }
  if (a == "del" && !confirm("حذف " + ids.length + (k == "fl" ? " عطل" : k == "fb" ? " ملاحظة" : " طلب") + " نهائياً؟")) return;
  var one = function (id) {
    if (k == "rq" && id.charAt(0) == "t") { var ti = id.slice(1);
      return a == "del" ? api("/api/admin/trials?id=" + ti, "DELETE").then(function () { TR = TR.filter(function (x) { return x.id != ti; }); })
        : api("/api/admin/trials", "PUT", { id: Number(ti), status: a }).then(function () { var x = trOf(ti); if (x) { x.status = a; x.done = new Date().toISOString(); } }); }
    if (k == "rq") { var wi = id.slice(1); return api("/api/admin/webreq", "PUT", { id: Number(wi), status: a }).then(function () { var x = wOf(wi); if (x) x.status = a; }); }
    if (k == "fl") return api("/api/admin/faults?id=" + id, "DELETE").then(function () { FL = FL.filter(function (f) { return f.id != id; }); });
    if (k == "fb") return a == "del" ? api("/api/admin/feedback?id=" + id, "DELETE").then(function () { FB = FB.filter(function (f) { return f.id != id; }); })
      : api("/api/admin/feedback", "PUT", { id: Number(id), seen: true }).then(function () { var f = fbOf(id); if (f) f.seen = true; });
    return Promise.resolve();
  };
  BUSY = true; isBar();
  var okN = 0, bad = {}, i = 0;
  (function next() {
    if (i >= ids.length) {
      BUSY = false; IS.ids = bad;
      all0.forEach(function (id) { if (ids.indexOf(id) < 0) IS.ids[id] = 1; });
      if (!isN()) isEnd();
      if (k == "rq") { BADGE[TAB_TRY] = TR.filter(function (y) { return y.status == "new"; }).length; BADGE[TAB_WEB] = WR.filter(function (y) { return y.status == "new"; }).length; }
      tabs(); if (T == ISP[k]) ISDRAW[k](); bulkBar();
      say("تم: " + okN + (okN < ids.length ? " · لم ينجح: " + (ids.length - okN) : ""));
      return;
    }
    var id = ids[i++];
    one(id).then(function () { okN++; say("جارٍ التنفيذ... " + i + " / " + ids.length); next(); }, function () { bad[id] = 1; next(); });
  })();
}

// the selection: one action for many devices (it is switched on in "خيارات")
function bkSel() { bk(function () { return SELMODE; }, function () { SELMODE = false; SEL = {}; viewRedraw(); bulkBar(); }); }
// v50: the pages where devices can be selected: the three pages of devices and «الموزعون» (a distributor's devices, «أجهزتي»)
function selPage(n) { n = n == null ? T : n; return isDevPage(n) || n == TAB_DIST; }
// «تحديد الكل» of one group on «الموزعون»: 'me' = «أجهزتي», else the id of a distributor. A second touch takes the group out again.
function selGroup(g) {
  var l = g == 'me' ? meList() : D.filter(function (v) { return v.dist === g; }), all = l.length > 0;
  if (!l.length) return;
  l.forEach(function (d) { if (!SEL[d.mac]) all = false; });
  if (!SELMODE) { SELMODE = true; bkSel(); }
  l.forEach(function (d) { if (all) delete SEL[d.mac]; else SEL[d.mac] = 1; });
  var n = 0, k; for (k in SEL) n++;
  if (!n) SELMODE = false;
  viewRedraw(); bulkBar();
}
function selGroupBtn(g, n) {
  if (n < 1) return '';
  var l = g == 'me' ? meList() : D.filter(function (v) { return v.dist === g; }), all = SELMODE && l.length > 0;
  l.forEach(function (d) { if (!SEL[d.mac]) all = false; });
  return '<button type="button" class="btn sm selg' + (all ? ' pri' : '') + '" onclick="selGroup(\'' + g + '\')">' + (all ? '✓ إلغاء التحديد' : 'تحديد الكل (' + l.length + ')') + '</button>';
}
function toggleSel() {
  SELMODE = !SELMODE;
  if (!SELMODE) SEL = {};
  listD();
  if (SELMODE) bkSel();
}
function selD(m, on) {
  if (on) SEL[m] = 1; else delete SEL[m];
  var e = $("dv-" + kid(m));
  if (e) e.classList.toggle("sel", !!on);
  var a = $("sall");
  if (a && !on) a.checked = false;
  bulkBar();
}
function selAll(on) {
  viewD().forEach(function (d) { if (on) SEL[d.mac] = 1; else delete SEL[d.mac]; });
  listD();
}
function clearSel() { SEL = {}; if (T == TAB_DIST) SELMODE = false; viewRedraw(); bulkBar(); }
// «تحديد الكل»: the selection is switched on and everything that the list shows (all of it, also what is not drawn yet) is selected.
// While there is a selection the same button ends it («إلغاء التحديد»).
function selBtn() {
  if (SELMODE) { SELMODE = false; SEL = {}; listD(); return; }
  SELMODE = true;
  bkSel();
  selAll(true);
}
function bulkBar() {
  if (IS.k) { isBar(); return; }
  var n = 0, k, e = $("bulk");
  for (k in SEL) n++;
  var on = selPage() && SELMODE && n > 0;
  document.body.classList.toggle("hasbulk", on);
  e.style.display = on ? "flex" : "none";
  e.innerHTML = on ? '<b>محدد: ' + n + '</b>' +
    '<button class="btn go" onclick="bulk(\'start\')"' + (BUSY ? " disabled" : "") + '>تفعيل +30 يوم</button>' +
    '<button class="btn" onclick="bulk(\'stop\')"' + (BUSY ? " disabled" : "") + '>إيقاف</button>' +
    (msgOk() ? '<button class="btn" onclick="msgSel()"' + (BUSY ? " disabled" : "") + '>✉ رسالة</button>' : "") +
    (DSOK && DSL.length ? '<button class="btn" onclick="moveSel()"' + (BUSY ? " disabled" : "") + '>⇄ نقل</button>' : "") +
    '<button class="btn x" onclick="bulk(\'del\')"' + (BUSY ? " disabled" : "") + '>حذف</button>' +
    '<button class="btn" onclick="clearSel()">إلغاء</button>' : "";
}
function bulkOne(m, kind) {
  var d = find(m);
  if (!d) return Promise.resolve(false);
  if (kind == "del") {
    return api("/api/admin/devices?mac=" + encodeURIComponent(m), "DELETE").then(function () { drop(m); return true; }, function () { return false; });
  }
  var ex = d.expiry, ac = d.active;
  if (kind == "stop") ac = false;
  else if (isEver(d)) ac = true;
  else { ac = true; ex = new Date(Math.max(Date.now(), t0(d.expiry)) + 30 * DAY).toISOString(); }
  return api("/api/admin/devices", "PUT", { mac: m, expiry: ex, active: ac, note: (d.note || "").trim() }).then(function () {
    d.expiry = ex; d.active = ac; d._st = stOf(d); d._kept = Date.now(); delete SEL[m];
    return true;
  }, function () { return false; });
}
// how many of these devices have time left (somebody uses them, or has paid for them); `working`: only the ones that are not stopped
function liveN(ms, working) {
  var n = 0;
  ms.forEach(function (m) { var d = find(m); if (d && Date.parse(d.expiry) > Date.now() && (!working || d.active !== false)) n++; });
  return n;
}
// What the selection does is asked first, in a box of the page (the same as the deletion of one device).
function bulk(kind) {
  var ms = [], k;
  for (k in SEL) if (find(k)) ms.push(k);
  if (!ms.length || BUSY) return;
  var n = ms.length, live = liveN(ms, kind == "stop");
  var head = { start: "تفعيل " + n + " جهاز؟", stop: "إيقاف " + n + " جهاز؟", del: "حذف " + n + " جهاز نهائياً؟" }[kind];
  var note = {
    start: "يُضاف 30 يوماً إلى المدة المتبقية لكل جهاز، والمنتهي يبدأ من اليوم.",
    stop: "يتوقف الجهاز عند الزبون فوراً، وتبقى أيامه ويمكنك إعادة تشغيله.",
    del: "يُمحى كل ما عليها (الملاحظات والاشتراكات) ولا يمكن التراجع. إن فتح أحدها التطبيق من جديد يُسجَّل كجهاز جديد."
  }[kind];
  var yes = { start: "نعم، فعّل", stop: "نعم، أوقف", del: "نعم، احذف" }[kind];
  modal('<h3 style="margin:0 0 6px">' + head + '</h3>' +
    (kind != "start" && live ? '<div class="warn">منها <b>' + live + ' جهاز</b> له أيام متبقية، ' + (kind == "del" ? "إن حذفتها توقفت عند الزبائن فوراً." : "وسيتوقف عند الزبون فوراً.") + '</div>' : "") +
    '<div class="meta">' + note + '</div>' +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn ' + (kind == "start" ? "go" : "pri") + '" id="bulkgo" onclick="bulkRun(\'' + kind + '\')">' + yes + '</button></div>');
}
function bulkRun(kind) {
  closeModal();
  var ms = [], k;
  for (k in SEL) if (find(k)) ms.push(k);
  if (!ms.length || BUSY) return;
  BUSY = true; bulkBar();
  var i = 0, running = 0, done = 0, okN = 0;
  function finish() {
    BUSY = false;
    // when nothing is left selected the page goes back to what it was (a device that the action did not reach stays selected)
    var left = 0, j;
    for (j in SEL) left++;
    if (!left) SELMODE = false;
    viewRedraw(); bulkBar();
    say("تم: " + okN + (okN < ms.length ? " · لم ينجح: " + (ms.length - okN) + " (ما زالت محددة)" : ""));
  }
  function next() {
    while (running < 6 && i < ms.length) {
      running++;
      bulkOne(ms[i++], kind).then(function (r) {
        running--; done++;
        if (r) okN++;
        say("جارٍ التنفيذ... " + done + " / " + ms.length);
        if (done == ms.length) finish(); else next();
      });
    }
  }
  next();
}

// ---- the subscription in use and the messages to devices (v34) ---------------------------------------------
// The Worker v34 gives every device "sub" (what the app says it plays) and "msg" (the message waiting for it); an older Worker gives
// neither, and then the panel shows no message button.
function msgOk() { for (var i = 0; i < D.length; i++) if ("sub" in D[i]) return true; return false; }
function dayOf(ms) { var t = new Date(Number(ms)); return isNaN(t.getTime()) || Number(ms) <= 0 ? "" : t.getFullYear() + "-" + p2(t.getMonth() + 1) + "-" + p2(t.getDate()); }
function subNow(d) {
  if (!d.sub) return "";
  // v36: the model and what plays now, then the subscription in use
  var dev = d.sub.md || d.sub.np ? '<div class="subnow">' + (d.sub.md ? '📱 <b>نوع الجهاز:</b> ' + esc(niceModel(d.sub.md)) : '') +
    (d.sub.np ? (d.sub.md ? '<br>' : '') + '▶ <b>آخر ما شغّله:</b> ' + esc(d.sub.np) + (d.sub.npat ? ' <small class="hint">(' + esc(ago(d.sub.npat)) + ')</small>' : '') : '') + '</div>' : '';
  if (!d.sub.pk) return dev;
  var end = dayOf(d.sub.pe);
  return dev + '<div class="subnow">📺 <b>الاشتراك الذي يعمل عليه:</b> ' + esc(d.sub.pk) + (d.sub.pu ? " · المستخدم <b class=\"mono\">" + esc(d.sub.pu) + "</b>" : "") +
    (end ? " · ينتهي " + end : "") + (d.sub.at ? ' <small class="hint">(منذ ' + esc(ago(d.sub.at)) + ')</small>' : "") + '</div>';
}
function MSGSHOW(d) { var p = rdPhone([d.mac]); return p ? d.msg.text.split(PMARK).join("\u200e+" + p) : d.msg.text; }

// ---- v50 (Worker v57): the subscription that the customer typed in the app himself (SHAMNA and the like): the panel sees its user and
// password, may take it into the panel («انقلو للوحة»: it becomes one of «اشتراكات الزبون», editable) or delete it (the app forgets it)
function typedBlock(d) {
  var t = d.sub && d.sub.typed;
  if (!t || !t.pu) return "";
  var k = "'" + d.mac + "'", b = d._busy ? " disabled" : "", name = t.pk || plSrvName(t.ps) || "سيرفر";
  var line = function (a, v, x) { return '<p><small>' + a + '</small><b>' + v + '</b>' + (x || "") + '</p>'; };
  return '<div class="sbs typed"><div class="sbh">كتبه الزبون بالتطبيق</div><section class="kv">' + line("السيرفر", esc(name)) +
    line("المستخدم", '<span class="mono">' + esc(t.pu) + '</span>', copyBtn(t.pu)) +
    (t.pp ? line("كلمة السر", '<span class="mono">' + esc(t.pp) + '</span>', copyBtn(t.pp)) : line("كلمة السر", '<small class="hint">التطبيق ما بيبعتها</small>')) +
    '<p id="se-typed"><small>المدة من السيرفر</small><b>' + seText(d.mac, "typed") + '</b><button type="button" class="lnk" onclick="seAsk(' + k + ',\'typed\')">🔄</button></p>' +
    '</section><div class="row" style="margin:6px 0 4px">' + (plSrvName(t.ps) ? '<button class="btn go" onclick="typedMove(' + k + ')"' + b + '>⬆ انقلو للوحة</button>' : "") +
    '<button class="btn x" onclick="typedDel(' + k + ')"' + b + '>حذف</button></div></div>';
}
// v53 (the owner, 2026-12-21: «في طريقة احذفو من اللوحة»): the package in use that the customer typed in the app (not one of
// «اشتراكات الزبون») is removed from here: the app (2.1.5 and later) forgets it at its next check (Worker v59)
function inUseDel(d) {
  var s = d.sub || {};
  if (!s.pk || (s.typed && s.typed.pu)) return "";
  var pk = String(s.pk).trim().toLowerCase();
  if (d.playlists.some(function (p) { return isSrv(p) && String(plSrvName(p.server) || "").trim().toLowerCase() == pk && (!s.pu || p.user == s.pu); })) return "";
  var k = "'" + d.mac + "'", v = appVer(d), okv = v && verCmp(v, "2.1.5") >= 0;
  return '<div class="row" style="margin:6px 4px 10px">' + (okv ? '<button class="btn x" onclick="inUseForget(' + k + ')"' + (d._busy ? " disabled" : "") + '>🗑 حذف من الجهاز</button>' :
    '<small class="hint">للحذف من هون لازم يكون التطبيق 2.1.5 أو أحدث (عندو ' + esc(v || "قديم") + ')</small>') + '</div>';
}
function inUseForget(m) {
  var d = find(m), s = d && d.sub;
  if (!s || !s.pk || d._busy) return;
  if (!confirm("حذف اشتراك " + s.pk + (s.pu ? " (" + s.pu + ")" : "") + " من جهاز الزبون؟\nالتطبيق بينسى اسم المستخدم وكلمة السر بأول فحص (خلال دقيقة تقريباً) وبيرجع لشاشة الباقات.")) return;
  d._busy = true; rOne();
  api("/api/admin/typed", "PUT", { mac: m, forget: true }).then(function () {
    delete s.pk; delete s.pu; delete s.pe; d._busy = false; d._kept = Date.now(); rOne(); say("تم، التطبيق بينساه بأول فحص");
  }).catch(function (e) { d._busy = false; rOne(); fail(e && e.message === "404" ? new Error("ما لقيت هالباقة بين السيرفرات") : e); });
}
function typedForget(d) {
  return api("/api/admin/typed", "PUT", { mac: d.mac, forget: true }).then(function () { if (d.sub) delete d.sub.typed; });
}
function typedMove(m) {
  var d = find(m), t = d && d.sub && d.sub.typed;
  if (!t || d._busy) return;
  // v52: app 2.1.6 does not send the password (Google Play Protect): the seller types it here
  var pw = t.pp || String(prompt("اكتب كلمة السر لاشتراك " + t.pu + " لتنقلو للوحة:") || "").trim();
  if (!pw) return;
  var twin = d.playlists.filter(function (p) { var c = plCreds(p); return c && c.u === t.pu && c.p === pw; })[0];
  if (d.playlists.length >= MAXPL) { say("وصلت إلى الحد الأقصى: " + MAXPL + " اشتراكات"); return; }
  if (t.pp && !confirm("نقل اشتراك " + (t.pk || "") + " (" + t.pu + ") للوحة؟\nبيصير من «اشتراكات الزبون»: بتقدر تعدّلو أو تحذفو.")) return;
  var list = twin ? d.playlists : d.playlists.concat([{ id: subNewId(d), name: "", server: String(t.ps), user: t.pu, pass: pw, by: "admin" }]);
  d._busy = true; rOne();
  subPut("a", d, list).then(function () { d.playlists = list; d.mine = true; return typedForget(d); }).then(function () {
    d._busy = false; d._kept = Date.now(); rOne(); say("صار الاشتراك باللوحة ✓");
  }).catch(function (e) { d._busy = false; rOne(); fail(e); });
}
function typedDel(m) {
  var d = find(m);
  if (!d || d._busy || !confirm("حذف الاشتراك اللي كتبه الزبون؟\nالتطبيق بينساه بأول فحص (خلال دقائق) وبيرجع لشاشة الباقات.")) return;
  d._busy = true; rOne();
  typedForget(d).then(function () { d._busy = false; rOne(); say("تم الحذف، التطبيق بينساه بأول فحص"); }).catch(function (e) { d._busy = false; rOne(); fail(e); });
}
// the end of each subscription read from its IPTV server (the owner: «بدي مباشر يقرء المدة»): on opening the page for the one in use,
// and with 🔄 for any of them. The Worker writes the end of the one in use (sub.pe) at once.
var SE = {};
function seText(m, pl) {
  var r = SE[m + "|" + pl];
  if (!r) return '<small class="hint">اضغط 🔄</small>';
  if (r.busy) return '<small class="hint">عم يقرأ…</small>';
  if (r.err) return '<small class="hint">' + esc(r.err) + '</small>';
  if (r.status == "refused") return '<span class="tag off">مرفوض: اسم أو كلمة سر غلط</span>';
  if (!r.exp) return "بدون تاريخ انتهاء";
  var left = r.exp - Date.now();
  return (left > 0 ? "ينتهي " : "انتهى ") + esc(fmt(new Date(r.exp).toISOString())) + (r.trial ? ' <span class="tag">تجريبي</span>' : "") + (left > 0 && left < 2 * DAY ? ' <span class="tag off">قرّب</span>' : "");
}
function seAsk(m, pl, quiet) {
  var key = m + "|" + pl;
  if (SE[key] && SE[key].busy) return;
  SE[key] = { busy: true }; seShow(m, pl);
  api("/api/admin/subend?mac=" + encodeURIComponent(m) + "&pl=" + encodeURIComponent(pl)).then(function (r) {
    SE[key] = r && r.ok ? r : { err: "ما في بيانات كافية لهالاشتراك" }; SE[key].t = Date.now();
    var d = find(m);
    if (r && r.written && d && d.sub) { d.sub.pe = r.exp; d._kept = 0; }
    if (r && r.written && T == TAB_ONE && ONE == m) rOne(); else seShow(m, pl);
  }).catch(function (e) {
    SE[key] = { err: e && e.message === "404" ? "بتشتغل بعد تحديث الخادم" : "السيرفر ما ردّ", t: Date.now() }; seShow(m, pl);
  });
}
function seShow(m, pl) { var e = $("se-" + (pl == "typed" ? "typed" : kid(pl))); if (e && ONE == m) e.querySelector("b").innerHTML = seText(m, pl); }
function endsBlock(d) {
  var l = d.playlists.filter(function (p) { return (isSrv(p) && p.user && p.pass) || plCreds(p); });
  if (!l.length) return "";
  var k = "'" + d.mac + "'";
  return '<section class="kv ends">' + l.map(function (p) {
    return '<p id="se-' + kid(p.id) + '"><small>' + esc(p.name || plSrvName(p.server) || "M3U") + (p.user ? " · " + esc(p.user) : "") + '</small><b>' + seText(d.mac, p.id) + '</b>' +
      '<button type="button" class="lnk" onclick="seAsk(' + k + ',\'' + p.id + '\')">🔄</button></p>';
  }).join("") + '</section>';
}
// opening the page: the subscription in use is read at once (once a minute at most)
function seAuto(d) {
  if (!d || !d.sub || !d.sub.pu) return;
  var pl = d.sub.typed && d.sub.typed.pu === d.sub.pu ? "typed" : "", i;
  if (!pl) for (i = 0; i < d.playlists.length; i++) { var c = d.playlists[i]; if (c.user === d.sub.pu || ((plCreds(c) || {}).u === d.sub.pu)) { pl = c.id; break; } }
  var r = pl && SE[d.mac + "|" + pl];
  if (pl && !(r && (r.busy || Date.now() - (r.t || 0) < 60000))) seAsk(d.mac, pl);
}
function msgNow(d) {
  // v50 (Worker v57): the app says when the customer pressed «موافق»; the Worker then takes the message away
  var ms = d.sub && d.sub.mseen;
  if ((!d.msg || !d.msg.text) && ms && ms.at) return '<div class="meta seen">✓ شاف الزبون آخر رسالة بعثتها ' + esc(ago(ms.at)) + '</div>';
  if (!d.msg || !d.msg.text) return "";
  return '<div class="msgnow"><b>✉ رسالتك لهذا الجهاز (أُرسلت ' + esc(ago(new Date(Number(d.msg.id)).toISOString())) + '):</b>' + esc(MSGSHOW(d)) +
    '<div class="row" style="margin-top:6px"><button class="btn sm" onclick="msgClear([\'' + d.mac + '\'])">حذف الرسالة</button></div></div>';
}
// ---- ready texts for the messages inside the app (v42): a touch writes the text, the seller may change it before it is sent ----
// The mark of the number is filled in by the Worker (v53) for every device: his distributor's number, else the seller's.
var PMARK = "{رقم الواتساب}", MYT = null, RDK = "free", RDT = "msgtext", RDP = "", RDS = "";
var RDY = [["try", "🎬 تمت إضافة تجربة"], ["new", "🆕 تم تفعيل الاشتراك"], ["soon", "⏰ قرّب يخلص"], ["over", "🔔 انتهى"], ["done", "✅ تم التجديد"], ["upd", "⬆️ حدّث التطبيق"], ["work", "🔧 صيانة"], ["ok", "👍 انحلّت المشكلة"], ["gift", "🎁 عرض أو تهنئة"], ["free", "✏️ من عندي"]];
// a trial that was just added: his own words, without a number (the owner, 2026-12-16)
function trialWords(on) {
  var m = /«(.+)»/.exec(on);
  return "🎬 تم تفعيل تجربتك المجانية" + (m ? "\n📡 السيرفر: " + m[1] : "") + "\n▶️ أغلق التطبيق وافتحه من جديد وابدأ المشاهدة\n💬 لأي ملاحظة:\nالإعدادات ← «قيّم التطبيق وأرسل ملاحظتك»\n✨ متابعة ممتعة ✨";
}
function rdText(k) {
  var wa = " عبر واتساب:\n" + PMARK, bye = "\n\nمع تحيات مركز حلب سات";
  var on = RDS ? " على سيرفر «" + RDS + "»" : "", how = "\n\nلتشغيله: أغلق التطبيق وافتحه من جديد، ثم ابدأ المشاهدة.";
  if (k == "try") return trialWords(on);
  if (k == "new") return "أهلاً بك 🌟\nتم تفعيل اشتراكك" + on + " ✅" + how + "\nنتمنى لك مشاهدة ممتعة." + bye;
  if (k == "soon") return "اشتراكك قارب على الانتهاء ⏰\nحتى لا تنقطع عنك المشاهدة، جدّد اشتراكك الآن بالتواصل معنا" + wa + bye;
  if (k == "over") return "انتهى اشتراكك 🔔\nلتعود إليك المشاهدة، جدّد اشتراكك بالتواصل معنا" + wa + bye;
  if (k == "done") return "تم تجديد اشتراكك ✅\nإن لم يظهر، أغلق التطبيق وافتحه من جديد.\nنتمنى لك مشاهدة ممتعة." + bye;
  if (k == "upd") return "صدر تحديث جديد للتطبيق ⬆️\nللتحديث: الإعدادات ← ميزات التطبيق ← زر التحديث." + bye;
  if (k == "work") return "نعمل حالياً على صيانة السيرفر 🔧\nستعود الخدمة في أقرب وقت، ونعتذر عن الإزعاج." + bye;
  if (k == "ok") return "تم حل المشكلة 👍\nأغلق التطبيق وافتحه من جديد.\nإن بقيت المشكلة، تواصل معنا" + wa + bye;
  if (k == "gift") return "عرض خاص 🎁\n(اكتب تفاصيل العرض أو التهنئة هنا)\n\nللاستفادة تواصل معنا" + wa + bye;
  var m = /^my(\d+)$/.exec(k); return m && MYT && MYT[m[1]] ? MYT[m[1]].x : "";
}
// the number that this device would get; "" = not the same for all
function rdPhone(ms) {
  var last = null;
  for (var i = 0; i < ms.length; i++) {
    var d = find(ms[i]), x = d && d.dist && dsFind(d.dist), n = String((x && x.active !== false && x.phone) || (C && C.contactPhone) || "").replace(/[^0-9]/g, "");
    if (last !== null && last !== n) return "";
    last = n;
  }
  return last || "";
}
function rdFill(t) { return RDP ? t.split(PMARK).join("\u200e+" + RDP) : t; }
function rdBox(id) {
  return '<div class="chips wrap" id="rdch" style="margin:10px 0"></div>' +
    '<textarea id="' + id + '" maxlength="1000" style="min-height:190px" placeholder="اكتب الرسالة..." oninput="rdNote()"></textarea>' +
    '<div class="meta" id="rdnote"></div><div class="row" id="rdmy" style="margin-top:6px"></div>';
}
function rdInit(id, phone) {
  RDT = id; RDP = phone; RDK = ""; if (id == "alltext") RDS = ""; rdDraw(); rdNote();
  if (!MYT) api("/api/admin/texts").then(function (l) { MYT = Array.isArray(l) ? l : []; if ($("rdch")) rdDraw(); }).catch(function () { });
}
function rdDraw() {
  var l = RDY.slice(0, -1).concat((MYT || []).map(function (m, i) { return ["my" + i, "⭐ " + m.t]; }), RDY.slice(-1)), my = /^my/.test(RDK);
  $("rdch").innerHTML = l.map(function (m) { return '<button type="button" class="chip' + (m[0] == RDK ? " on" : "") + '" onclick="rdTpl(\'' + m[0] + '\')">' + esc(m[1]) + '</button>'; }).join("");
  $("rdmy").innerHTML = MYT ? '<button type="button" class="btn sm" onclick="rdSave()">⭐ احفظها في رسائلي</button>' + (my ? '<button type="button" class="btn sm" onclick="rdDel()">حذف من رسائلي</button>' : "") : "";
}
function rdTpl(k) {
  var t = $(RDT); if (!t) return;
  RDK = k; t.value = rdFill(rdText(k)); t.scrollTop = 0; rdDraw(); rdNote();
  if (k == "free") t.focus();
}
function rdNote() {
  var t = $(RDT), e = $("rdnote"); if (!t || !e) return;
  e.textContent = t.value.indexOf(PMARK) >= 0 ? "مكان «" + PMARK + "» يظهر لكل زبون رقم موزعه، أو رقمك إن لم يكن له موزع." : "";
}
function rdPut(l, text) { return api("/api/admin/texts", "PUT", l).then(function (r) { MYT = Array.isArray(r) ? r : l; if ($("rdch")) rdDraw(); say(text); }).catch(fail); }
function rdSave() {
  var t = $(RDT), x = t ? t.value.trim() : "", at = /^my(\d+)$/.exec(RDK), cur = at && MYT[at[1]];
  if (!x) { say("اكتب الرسالة أولاً"); return; }
  if (MYT.length >= 40 && !cur) { say("عندك 40 رسالة محفوظة، احذف واحدة أولاً"); return; }
  var n = prompt("اسم الرسالة (يظهر على الزر):", cur ? cur.t : ""); n = n ? n.trim() : "";
  if (!n) return;
  // the number of this customer does not stay in the saved text
  if (RDP) x = x.split("\u200e+" + RDP).join(PMARK);
  var l = MYT.slice(), k = -1;
  l.forEach(function (m, i) { if (m.t == n) k = i; });
  if (k >= 0) l[k] = { t: n, x: x }; else { l.push({ t: n, x: x }); k = l.length - 1; }
  RDK = "my" + k;
  rdPut(l, "تم حفظ الرسالة ⭐");
}
function rdDel() {
  var at = /^my(\d+)$/.exec(RDK); if (!at || !MYT[at[1]] || !confirm("حذف «" + MYT[at[1]].t + "» من رسائلي؟")) return;
  var l = MYT.slice(); l.splice(Number(at[1]), 1); RDK = "";
  rdPut(l, "تم الحذف");
}
// the box of a message: to one device (from its card) or to the devices that are selected
var MSGTO = [];
// [k]: the ready text to begin with, [srv]: the server that was given just now
function msgOpen(ms, k, srv) {
  MSGTO = ms.slice();
  var one = MSGTO.length == 1 ? find(MSGTO[0]) : null;
  var lp = one && one.playlists[one.playlists.length - 1];
  RDS = srv != null ? srv : (lp && isSrv(lp) ? plSrvName(lp.server) || "" : "");
  modal((k ? '<div class="rdok">✅ انضاف الاشتراك. خبّر الزبون:</div>' : "") + '<h3 style="margin:0 0 6px">رسالة إلى ' + (one ? esc(one.note || one.mac) : MSGTO.length + " جهاز") + '</h3>' +
    '<div class="meta">تظهر للزبون داخل التطبيق مرة واحدة، ولا تختفي حتى يضغط «موافق».</div>' + rdBox("msgtext") +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn pri" id="msggo" onclick="msgSend()">إرسال للجهاز</button>' +
    (one ? '<button class="btn" id="msgcp" onclick="msgCopy()">📋 نسخ للواتساب</button>' : "") + '</div>');
  rdInit("msgtext", rdPhone(MSGTO));
  if (k) rdTpl(k);
}
// the same words for the chat where the customer has written (the owner, 2026-12-16); with his number the chat opens by itself
function msgCopy() {
  var t = $("msgtext"), x = t ? t.value.trim() : "", d = find(MSGTO[0]);
  if (!x) { say("اكتب الرسالة أولاً"); return; }
  copyText(x);
  if (d && d.phone && waPhone(d)) window.open(waUrl(waPhone(d), x), "_blank");
}
function msgSel() {
  var ms = [], k;
  for (k in SEL) if (find(k)) ms.push(k);
  if (ms.length) msgOpen(ms);
}
function msgPut(ms, text) {
  return api("/api/admin/message", "PUT", { macs: ms, text: text }).then(function (r) {
    var v = r && r.id ? { id: r.id, text: text } : null;
    ms.forEach(function (m) { var d = find(m); if (d) d.msg = v; });
    return r;
  });
}
function msgSend() {
  var t = $("msgtext"), text = t ? t.value.trim() : "";
  if (!text) { say("اكتب الرسالة أولاً"); return; }
  var b = $("msggo"); if (b) b.disabled = true;
  msgPut(MSGTO, text).then(function (r) {
    closeModal();
    if (MSGTO.length > 1) { SEL = {}; SELMODE = false; }
    viewRedraw(); bulkBar();
    say("تم إرسال الرسالة إلى " + ((r && r.changed) || 0) + " جهاز");
  }).catch(function (e) {
    if (b) b.disabled = false;
    if (e && e.message === "503") say("الرسائل غير مفعّلة بعد على الخادم"); else fail(e);
  });
}
function msgClear(ms) {
  msgPut(ms, "").then(function () { viewRedraw(); say("تم حذف الرسالة"); }).catch(fail);
}

// ---- the customers' notes and ratings (v34) -----------------------------------------------------------------
// The app sends them (Settings → «ملاحظات وتقييم»); here they are listed, newest first. «رد» sends a message to that device (it shows
// in the app once, like every message) and keeps the reply beside the note.
var FB = [], FBQ = "all", FBLOAD = false;
function starsOf(n) {
  var h = "";
  for (var i = 1; i <= 5; i++) h += '<span class="' + (i <= n ? "on" : "") + '">★</span>';
  return '<span class="fbst" title="' + n + ' من 5">' + h + '</span>';
}
// v55 (Worker v61): the ratings shown in «آراء العملاء» on halepsat.org, picked here (at most 12, in this order)
var SRV = [], SRVOK = false;
function srvLoad() { api("/api/admin/sitereviews").then(function (r) { SRV = (r && r.ids) || []; SRVOK = true; if (T == TAB_FB && FBLOAD) listFb(); }, function () {}); }
function fbWeb(id) {
  if (!SRVOK) { say("لحظة..."); return; }
  var l = SRV.slice(), i = l.indexOf(id);
  if (i >= 0) l.splice(i, 1); else { if (l.length >= 12) { say("بيطلع عالموقع 12 تقييم بالأكتر، شيل واحد أول"); return; } l.push(id); }
  api("/api/admin/sitereviews", "PUT", { ids: l }).then(function (r) {
    SRV = (r && r.ids) || l; listFb();
    say(i >= 0 ? "انشال من الموقع" : "صار يطلع بالموقع ✓ (خلال 5 دقائق)");
  }).catch(fail);
}
function rFb() {
  srvLoad();
  $("view").innerHTML = '<div id="fbbar"></div><div id="fblist"><div class="card"><small class="hint">جارٍ التحميل...</small></div></div>';
  api("/api/admin/feedback").then(function (l) {
    FB = Array.isArray(l) ? l : []; FBLOAD = true;
    if (T == TAB_FB) listFb();
  }).catch(function (e) {
    if (T != TAB_FB) return;
    $("fblist").innerHTML = '<div class="card"><small class="hint">' + (e && e.message === "404" ? "هذه الصفحة تعمل بعد تحديث الخادم." : "تعذّر الاتصال بالخادم") + '</small></div>';
  });
}
function listFb() {
  var all = FB.length, fresh = 0, sum = 0, rated = 0;
  FB.forEach(function (f) { if (!f.seen) fresh++; if (f.stars) { sum += f.stars; rated++; } });
  var chip = function (q, label) { return '<button type="button" class="chip' + (FBQ == q ? " on" : "") + '" onclick="FBQ=\'' + q + '\';listFb()">' + label + '</button>'; };
  $("fbbar").innerHTML = '<div class="chips">' + chip("all", "الكل <b>" + all + "</b>") + chip("new", "جديد <b>" + fresh + "</b>") +
    (rated ? '<span class="chip fbavg">متوسط التقييم <b>' + (Math.round(sum / rated * 10) / 10) + '</b> <span class="fbst"><span class="on">★</span></span></span>' : "") +
    '</div>' + (FB.some(function (f) { return f.text && f.stars; }) ? '<button type="button" class="btn" id="fbshb" style="width:100%;margin:8px 0 10px" onclick="fbShot()">📸 وضع التصوير</button>' : "");
  var l = FB.filter(function (f) { return FBQ != "new" || !f.seen; });
  ISV.fb = l.map(function (f) { return String(f.id); });
  $("fbbar").insertAdjacentHTML("beforeend", '<div class="ishead">' + isHead("fb") + '</div>');
  if (!l.length) { $("fblist").innerHTML = '<div class="card"><small class="hint">' + (all ? "لا يوجد جديد." : "لم تصل أي ملاحظة بعد.") + '</small></div>'; return; }
  $("fblist").innerHTML = l.map(function (f) {
    var d = find(f.mac) || {}, note = f.note || d.note || "", place = placeOf({ country: f.country || d.country || "" });
    var sub = f.pk || (d.sub && d.sub.pk) || "";
    var meta = [esc(ago(f.created))];
    if (place) meta.push(place);
    if (sub) meta.push('<span class="tag subtag">📺 ' + esc(sub) + (d.sub && d.sub.pu && d.sub.pk == sub ? " · " + esc(d.sub.pu) : "") + '</span>');
    if (!f.seen) meta.push('<span class="tag">جديد</span>');
    return '<div class="card dev fb' + (IS.ids[f.id] && IS.k == "fb" ? " sel" : "") + '" id="fb-' + f.id + '"><div class="head">' + isChk("fb", f.id) + '<div class="tap"><div class="names"><div class="mac">' + esc(f.mac) + '</div><small>' + (note ? esc(note) : "بدون ملاحظة") + '</small></div>' +
      (f.stars ? '<span class="pill fbpill">' + starsOf(f.stars) + '</span>' : "") + '</div></div>' +
      '<div class="meta">' + meta.join(" · ") + '</div>' +
      (f.text ? '<div class="msgnow fbtext">' + esc(f.text) + '</div>' : "") +
      (f.reply ? '<div class="meta" style="margin-top:6px">↩ رددت عليه: «' + esc(f.reply) + '»</div>' : "") +
      '<div class="acts"><button class="btn go" onclick="fbReply(' + f.id + ')">↩ رد</button>' +
      (f.stars && f.text ? '<button class="btn' + (SRV.indexOf(f.id) >= 0 ? " web on" : " web") + '" onclick="fbWeb(' + f.id + ')">' + (SRV.indexOf(f.id) >= 0 ? "🌐 عالموقع ✓" : "🌐 اعرضه عالموقع") + '</button>' : "") +
      (f.seen ? "" : '<button class="btn" onclick="fbSeen(' + f.id + ')">✓ تمت القراءة</button>') +
      '<button class="btn x" onclick="fbDel(' + f.id + ')">حذف</button></div></div>';
  }).join("");
}
// v47: the page as he may show it: real words and stars of the customers only, without MAC, name, subscription or buttons. He takes the
// screenshot himself; a touch on a card leaves it out, Back or a touch on the title ends it. (the owner, 2026-12-16)
function fbShot() {
  var n = 0, sum = 0;
  FB.forEach(function (f) { if (f.stars) { n++; sum += f.stars; } });
  var avg = Math.round(sum / n * 10) / 10, b = document.createElement("div");
  b.id = "fbshot";
  b.innerHTML = '<div class="fsh" onclick="fbShotEnd()"><span class="lg-logo" role="img" aria-label="حلب سات"></span><div><b>تقييم العملاء</b><span>حلب سات · HALEB TV</span></div></div>' +
    '<div class="fsa"><b>' + avg + '</b><div>' + starsOf(Math.round(avg)) + '<span>متوسط تقييم عملائنا من 5</span></div></div>' +
    FB.filter(function (f) { return f.text && f.stars; }).map(function (f) {
      var d = find(f.mac) || {}, place = placeOf({ country: f.country || d.country || "" });
      return '<div class="fsc" onclick="this.remove()"><div class="fst">' + starsOf(f.stars) + '<span>' + (place || "") + '</span></div><p>' + esc(f.text) + '</p></div>';
    }).join("");
  document.body.appendChild(b); document.body.classList.add("shot");
  bk(function () { return !!$("fbshot"); }, fbShotEnd);
  say("اضغط على أي رأي لتخفيه · للخروج زر الرجوع");
}
function fbShotEnd() { var b = $("fbshot"); if (b) b.remove(); document.body.classList.remove("shot"); }
function fbOf(id) { for (var i = 0; i < FB.length; i++) if (FB[i].id == id) return FB[i]; return null; }
function fbSeen(id) {
  api("/api/admin/feedback", "PUT", { id: id, seen: true }).then(function () { var f = fbOf(id); if (f) f.seen = true; listFb(); }).catch(fail);
}
function fbDel(id) {
  if (!confirm("حذف هذه الملاحظة؟")) return;
  api("/api/admin/feedback?id=" + id, "DELETE").then(function () { FB = FB.filter(function (f) { return f.id != id; }); listFb(); say("تم الحذف"); }).catch(fail);
}
var FBTO = 0;
function fbReply(id) {
  var f = fbOf(id); if (!f) return;
  FBTO = id;
  modal('<h3 style="margin:0 0 6px">رد على ' + esc(f.note || f.mac) + '</h3>' +
    (f.text ? '<div class="msgnow fbtext" style="margin:0 0 8px">' + esc(f.text) + '</div>' : "") +
    '<div class="meta">يصله الرد داخل التطبيق مرة واحدة مع زر «تمام».</div>' +
    '<textarea id="msgtext" maxlength="1000" placeholder="اكتب الرد..."></textarea>' +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn pri" id="msggo" onclick="fbSend()">إرسال الرد</button></div>');
  var t = $("msgtext"); if (t) t.focus();
}
function fbSend() {
  var f = fbOf(FBTO), t = $("msgtext"), text = t ? t.value.trim() : "";
  if (!f) return;
  if (!text) { say("اكتب الرد أولاً"); return; }
  var b = $("msggo"); if (b) b.disabled = true;
  msgPut([f.mac], text).then(function () {
    return api("/api/admin/feedback", "PUT", { id: f.id, reply: text, seen: true });
  }).then(function () {
    f.reply = text; f.seen = true; closeModal(); listFb(); say("تم إرسال الرد");
  }).catch(function (e) {
    if (b) b.disabled = false;
    if (e && e.message === "503") say("الرسائل غير مفعّلة بعد على الخادم"); else fail(e);
  });
}

// ---- the settings ------------------------------------------------------------------------------------------
function fc(k, lab, t, hint) {
  return '<label>' + lab + '</label><input type="' + t + '" value="' + esc(C[k]) + '" oninput="C.' + k + '=this.value">' +
    (hint ? '<small class="hint">' + hint + '</small>' : "");
}
// a link to give to somebody, to copy
function linkRow(label, url) {
  return '<label>' + label + '</label><div class="row" style="flex-wrap:nowrap"><input class="mono" type="text" readonly value="' + esc(url) + '" onfocus="this.select()" style="flex:1;min-width:0">' +
    '<button class="btn" onclick="copyText(\'' + url + '\')">نسخ</button></div>';
}
// ---- the pages that the settings lead to ------------------------------------------------------------------------------
// The servers (the packages that the app shows).
function rSrv() {
  $("view").innerHTML = '<div class="bar"><input type="text" id="sq" placeholder="ابحث عن سيرفر..." value="' + esc(Q) + '" oninput="Q=this.value;listS()">' +
    '<button class="btn sm" onclick="addS()">+</button><button class="btn pri sm" onclick="saveS()">حفظ</button></div>' +
    '<div class="selrow"><span id="scnt0"></span></div><div id="slist"></div>';
  listS();
}
// The message that every user of the app receives.
function rMsg() {
  // what is written here is sent only by its own button (MSG is what the customers get; another page's save sends MSG again)
  $("view").innerHTML = '<div class="card"><small class="hint">تصل هذه الرسالة مرة واحدة إلى كل من يستعمل التطبيق، وإلى كل زبون جديد ما دامت محفوظة هنا.</small>' + rdBox("alltext") +
    '<div class="row" style="margin-top:12px"><button class="btn pri" id="allgo" onclick="allSend()">إرسال للكل</button>' + (MSG ? '<button class="btn" onclick="allStop()">إيقاف الرسالة الحالية</button>' : "") + '</div></div>';
  $("alltext").value = MSG;
  rdInit("alltext", "");
}
function allSend() {
  var x = $("alltext").value.trim();
  if (!x) { say("اكتب الرسالة أولاً"); return; }
  if (!confirm("إرسال هذه الرسالة إلى كل المستخدمين؟\n\n" + x)) return;
  MSG = x; saveC(); rMsg();
}
function allStop() {
  if (!confirm("إيقاف الرسالة الحالية؟ لن تصل إلى من لم يفتح التطبيق بعد.")) return;
  MSG = ""; saveC(); rMsg();
}
// The version of the app and the address that it is updated from.
function rUpd() {
  $("view").innerHTML = '<div class="card"><small class="hint">إن كان هذا الإصدار أعلى من إصدار التطبيق عند المستخدم عرض له التطبيق التحديث من الرابط أدناه.</small>' + fc("version", "رقم إصدار التطبيق", "text") + fc("updateUrl", "رابط تحديث التطبيق (APK)", "text") +
    '<label class="chk" style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="cforce"' + (C.force === true ? " checked" : "") +
    ' onchange="C.force=this.checked"> <b>تحديث إجباري</b></label>' +
    '<small class="hint">إذا فعّلته: التطبيق (من الإصدار 2.0.8 فما فوق) لا يعمل حتى يحدّث الزبون، بلا زر «لاحقاً». استعمله للإصلاحات المهمة فقط. الإصدارات الأقدم يظهر لها التحديث مع زر «لاحقاً».</small>' +
    '<div class="row" style="margin-top:12px"><button class="btn pri" onclick="saveC()">حفظ</button></div></div>';
}
// The rest: the trial, the speed test, the WhatsApp number.
function rSet() {
  $("view").innerHTML = '<div class="card">' +
    fc("trialDays", "أيام التجربة للجهاز الجديد", "number", "0 = بلا تجربة: الجهاز الجديد يظهر في «الأجهزة» بحالة «بانتظار التفعيل» ولا يعمل حتى تفعّله أنت.") +
    fc("speedTestUrl", "رابط ملف اختبار السرعة (اختياري)", "text") +
    (C.contactPhone !== undefined ? fc("contactPhone", "رقم واتساب الإدارة (يفتحه رمز QR في التطبيق)", "text",
      "بالصيغة الدولية بدون + ولا صفر في أولها، مثل 905374566687. الزبون الذي ليس له موزع يتواصل مع هذا الرقم، وزبائن كل موزع يتواصلون مع رقم موزعهم.") : "") +
    '<div class="row" style="margin-top:12px"><button class="btn pri" onclick="saveC()">حفظ الإعدادات</button></div></div>';
}

// ---- the settings: the pages that are not needed every day, and the links to give ------------------------------------
function rHub() {
  var h = "";
  SETP.forEach(function (p) {
    h += '<button type="button" class="hubrow" onclick="go(' + p[0] + ')">' + ic(p[3]) + '<span><b>' + p[1] + '</b><small>' + p[2] + '</small></span><i aria-hidden="true">‹</i></button>';
  });
  $("view").innerHTML = '<div class="hub">' + h + '</div>' +
    '<div class="card"><b>روابط للمشاركة</b>' + linkRow("رابط تحميل التطبيق للزبائن", GETURL) + linkRow("رابط لوحة التحكم (للموزعين)", HOMEURL) + '</div>' +
    '<button type="button" class="btn x" style="width:100%" onclick="logout()">تسجيل الخروج</button>';
}
function saveC() {
  // "matches" stays in the stored message as an empty list: old app versions read that key
  var body = {
    version: C.version, updateUrl: C.updateUrl, trialDays: C.trialDays, speedTestUrl: C.speedTestUrl,
    message: JSON.stringify({ m: MSG, matches: [] }), force: C.force === true
  };
  // sent only when the Worker has told this panel the number (an older Worker does not know it)
  if (C.contactPhone !== undefined) body.contactPhone = String(C.contactPhone || "").trim();
  api("/api/admin/config", "PUT", body).then(function () { say("تم الحفظ"); }).catch(fail);
}


// =====================================================================================================
// v41: the panel put in order (the owner, 2026-12-16; drawing docs/mock/panel_new.jpg): a home page with what needs him today, the
// customers in one line each, a page for every customer, the requests in one place, and five entries in a bar at the bottom.
// =====================================================================================================
// when the customer stops watching: the end of the subscription he plays when his server has told it, or of the activation when that
// comes first
function subEnd(d) { var e = d.sub ? Number(d.sub.pe) : 0; return e > 0 ? e : 0; }
function endAt(d) { var a = t0(d.expiry), e = subEnd(d); return e && e < a ? e : a; }
function isTwo(d) { var l = endAt(d) - Date.now(); return d._st == "active" && l > 0 && l <= 2 * DAY; }
function isOver(d) { return d._st == "active" && endAt(d) <= Date.now(); }
function leftText(ms) {
  var h = Math.max(1, Math.ceil(ms / 3600000)), n = Math.ceil(ms / DAY);
  if (ms <= DAY) return h == 1 ? "أقل من ساعة" : (h == 2 ? "ساعتان" : h + (h <= 10 ? " ساعات" : " ساعة"));
  return n == 2 ? "يومان" : n + (n <= 10 ? " أيام" : " يوم");
}
function endPill(d) {
  var l = endAt(d) - Date.now(), p = function (c, t) { return '<span class="ep ' + c + '">' + t + '</span>'; };
  if (d._st == "stopped") return p("r", "موقوف");
  if (d._st == "waiting") return p("y", "بانتظار التفعيل");
  if (d._st == "expired") return p("r", "انتهى");
  if (l <= 0) return p("r", "خلص الاشتراك");
  if (everT(endAt(d))) return p("g", "♾ دائم");
  return p(l <= DAY ? "r" : (l <= SOON ? "y" : "g"), "باقي " + leftText(l));
}
function srvOf(d) {
  if (d.sub && d.sub.pk) return d.sub.pk;
  var p = d.playlists[0];
  return p ? (isSrv(p) ? plSrvName(p.server) || p.name : p.name) || "M3U" : "";
}
function avaOf(d) { var n = (d.note || "").trim(); return '<i class="av' + (isOnline(d) ? " on" : "") + '">' + (n ? esc(Array.from(n)[0]) : ic("tv")) + '</i>'; }
// one customer, one line; a touch opens his page
function rowD(d) {
  var k = "'" + d.mac + "'", s = [srvOf(d), d.dist ? "<u>" + esc(distName(d.dist) || "موزع محذوف") + "</u>" : ""], nf = fltCount(d.mac);
  if (s[0]) s[0] = esc(s[0]); else s[0] = d.note ? "" : (d.sub && d.sub.md ? esc(niceModel(d.sub.md)) : "بدون اسم");
  return '<div class="cu' + (SEL[d.mac] ? " sel" : "") + '" id="dv-' + kid(d.mac) + '">' +
    (SELMODE ? '<label class="chk"><input type="checkbox"' + (SEL[d.mac] ? " checked" : "") + ' onchange="selD(' + k + ',this.checked)"></label>' : "") +
    '<button type="button" class="cub" onclick="openOne(' + k + ')">' + avaOf(d) + '<span class="cun"><b' + (d.note ? "" : ' class="mono"') + '>' + esc(d.note || d.mac) + '</b><small>' + s.filter(Boolean).join(" · ") + (nf ? ' · <em>⚠ ' + nf + '</em>' : "") + '</small>' + retLine(d.mac) + '</span>' + endPill(d) + '</button>' + (SELMODE ? "" : '<button type="button" class="cum" title="أوامر" onclick="rowMenu(event,' + k + ')">⋯</button>') + '</div>';
}
// ---- the page of one customer ----
var ONE = "";
function openOne(m) {
  if (!find(m)) { go(TAB_DEV); DQ = m; rD(); return; }
  var was = pageNow();
  SEL = {}; SELMODE = false; isEnd(); ONE = m; T = TAB_ONE;
  tabs(); draw(); bulkBar(); window.scrollTo(0, 0);
  seAuto(find(m));
  bk(function () { return T == TAB_ONE; }, function () { pageTo(was); });
}
function oneBack() { if (BKI > 0 && bkLive(BKS[BKI])) history.back(); else go(TAB_DEV); }
function rOne() {
  var d = find(ONE);
  if (!d) { $("view").innerHTML = '<button type="button" class="back" onclick="oneBack()">→ رجوع</button><div class="card">هذا الجهاز لم يعد موجوداً.</div>'; return; }
  var k = "'" + d.mac + "'", b = d._busy ? " disabled" : "", l = endAt(d) - Date.now(), e = subEnd(d), st = d._st, se = e && e <= t0(d.expiry);
  var ac = function (i, t, f, c) { return '<button type="button" class="ac ' + (c || "") + '" onclick="' + f + '"' + b + '>' + ic(i) + '<span>' + t + '</span></button>'; };
  var line = function (t, v, x) { return '<p><small>' + t + '</small><b>' + v + '</b>' + (x || "") + '</p>'; };
  $("view").innerHTML = '<div id="one"><button type="button" class="back" onclick="oneBack()">→ رجوع</button>' +
    '<div class="hero">' + avaOf(d) + '<div><b>' + esc(d.note || "بدون اسم") + '</b><small>' + (st == "active" && everT(endAt(d)) ? "التفعيل دائم" : st == "active" ? (se ? "الاشتراك " : "التفعيل ") + (l > 0 ? "ينتهي " : "انتهى ") + esc(fmt(new Date(endAt(d)).toISOString())) : seenOf(d)) + '</small></div>' + endPill(d) + '</div>' +
    '<div class="acs">' + ac("clock", st == "active" ? "تمديد" : "تفعيل", st == "stopped" ? "startD(" + k + ")" : "pickD(" + k + ")", "go") + ac("plus", "اشتراك", "subOpen('a'," + k + ")") +
    (msgOk() ? ac("chat", "رسالة", "msgOpen([" + k + "])") : "") + ac("phone", "واتساب", "waOpen(" + k + ")") + '</div>' + (d._pick ? pickBox(d) : "") + retBlock(d.mac) +
    '<h2>الزبون</h2><section class="kv frm"><label>الاسم<input type="text" id="onenote" value="' + esc(d.note) + '" placeholder="اسم الزبون" onchange="saveNote(' + k + ',this.value)"></label>' +
    '<label>رقم واتساب<input type="text" inputmode="tel" autocomplete="off" class="mono" dir="ltr" style="text-align:left" id="onephone" value="' + esc(d.phone || "") + '" placeholder="+963..." onchange="savePhone(' + k + ',this.value)"></label></section>' +
    '<h2>الاشتراك</h2>' + (d.sub && d.sub.pk ? '<section class="kv">' + line("السيرفر", esc(d.sub.pk)) + (d.sub.pu ? line("المستخدم", '<span class="mono">' + esc(d.sub.pu) + '</span>', copyBtn(d.sub.pu)) : "") + (e ? line("ينتهي", esc(dayOf(e))) : "") + (d.sub.np ? line("آخر ما شاهده", esc(d.sub.np)) : "") + '</section>' + inUseDel(d) : "") +
    typedBlock(d) + subBlock("a", d) + endsBlock(d) + msgNow(d) +
    '<h2>الجهاز</h2><section class="kv">' + line("الحالة", seenOf(d)) + line("MAC", '<span class="mono">' + esc(d.mac) + '</span>', copyBtn(d.mac)) + (d.key ? line("Device Key", '<span class="mono">' + esc(d.key) + '</span>', copyBtn(d.key)) : "") +
    line("النوع", esc((d.sub && d.sub.md ? niceModel(d.sub.md) : "غير معروف") + (d.sub && d.sub.os ? " · أندرويد " + d.sub.os : ""))) + line("نسخة التطبيق", esc(appVer(d) || (d.last_seen ? "قديمة" : "لم يتصل بعد"))) + fupLine(d) + line("سُجّل", esc(fmt(d.created))) +
    '<p><small>انتهاء التفعيل</small><input type="date" value="' + esc((d.expiry || "").slice(0, 10)) + '" onchange="saveExp(' + k + ',this.value)"></p>' +
    (DSOK ? line("صاحب الجهاز", d.dist ? esc(distName(d.dist) || "موزع محذوف") : "لي", '<button type="button" class="lnk" onclick="moveOpen([' + k + '])">⇄ نقل</button>') : "") + '</section>' +
    '<div class="dz">' + (st == "active" ? '<button class="btn x" onclick="stopD(' + k + ')"' + b + '>إيقاف الجهاز</button>' : "") + '<button class="btn" onclick="pinD(' + k + ')">تصفير رمز الباقات</button><button class="btn x" onclick="delD(' + k + ')">حذف</button></div></div>';
}
function savePhone(m, v) {
  var d = find(m), t = phoneIn(v);
  if (!d || (d.phone || "") === t) return;
  if (t && t.replace(/\D/g, "").length < 8) { say("رقم الواتساب قصير، اكتبه مع رمز البلد"); return; }
  quick(d, function () { d.phone = t; }, t ? "تم حفظ الرقم" : "تم حذف الرقم", { phone: true });
}
function phoneIn(v) { return String(v || "").replace(/[٠-٩۰-۹]/g, function (c) { var n = c.charCodeAt(0); return String(n >= 0x06f0 ? n - 0x06f0 : n - 0x0660); }).replace(/[^0-9+]/g, "").replace(/(?!^)\+/g, "").slice(0, 20); }
// a number typed the way people say it at home (0944...) gets the code of the country where the device is
var DIAL = { SY: 963, TR: 90, DE: 49, SE: 46, NL: 31, AT: 43, DK: 45, NO: 47, FR: 33, BE: 32, CH: 41, GB: 44, ES: 34, GR: 30, LB: 961, JO: 962, IQ: 964, SA: 966, KW: 965, AE: 971, QA: 974, BH: 973, OM: 968, EG: 20 };
function waPhone(d) {
  var t = String(d.phone || "").replace(/\D/g, "");
  if (t.indexOf("00") === 0) return t.slice(2);
  if (t.charAt(0) == "0" && String(d.phone).charAt(0) != "+") return DIAL[d.country] ? DIAL[d.country] + t.slice(1) : "";
  return t;
}
// ---- WhatsApp with a ready text: it opens the chat with the text written, the seller presses send, and it stays there ----
var WAM = "", WAK = [["soon", "⏰ قرّب يخلص"], ["over", "🔔 انتهى"], ["done", "✅ تم التجديد"], ["back", "👋 اشتقنا لك"], ["login", "🔑 بيانات الدخول"], ["free", "✏️ من عندي"]];
function waText(k, d) {
  var n = d.note ? " " + d.note : "", s = srvOf(d), on = s ? " على سيرفر " + s : "", bye = "\n\nمع تحيات مركز حلب سات", p = d.playlists[0], l = endAt(d) - Date.now();
  if (k == "soon") return "مرحباً" + n + " 🌟\nاشتراكك" + on + (l > 0 ? " ينتهي خلال " + leftText(l) : " قارب على الانتهاء") + ".\nحتى لا تنقطع عنك المشاهدة، هل نجدّده لك؟" + bye;
  if (k == "over") return "مرحباً" + n + " 🌟\nانتهى اشتراكك" + on + ".\nللتجديد رد على هذه الرسالة." + bye;
  if (k == "done") return "مرحباً" + n + " 🌟\nتم تجديد اشتراكك" + on + " ✅\nإن لم يظهر، أغلق التطبيق وافتحه من جديد." + bye;
  if (k == "back") return "مرحباً" + n + " 👋\nمعك مركز حلب سات.\nجرّبت تطبيقنا" + on + " وحابين نعرف رأيك.\n\nإذا واجهتك أي مشكلة خبرنا لنحلها، وإذا أعجبك منجهّزلك اشتراكك 🌟";
  if (k == "login") return "مرحباً" + n + " 🌟\nبيانات اشتراكك" + on + ":\n" + (p && isSrv(p) ? "اسم المستخدم: " + (p.user || "") + "\nكلمة المرور: " + (p.pass || "") : (p && p.url ? p.url : "اسم المستخدم: " + ((d.sub && d.sub.pu) || "") + "\nكلمة المرور: ")) + bye;
  return "";
}
function waOpen(m, tpl) {
  var d = find(m);
  if (!d) return;
  if (!d.phone) { say("اكتب رقم واتساب الزبون أولاً"); var e = $("onephone"); if (e) e.focus(); return; }
  if (!waPhone(d)) { say("أضف رمز البلد للرقم، مثل +963"); var f = $("onephone"); if (f) f.focus(); return; }
  WAM = m;
  modal('<h3 style="margin:0 0 6px">واتساب' + (d.note ? ": " + esc(d.note) : "") + '</h3><div class="meta"><b class="mono" dir="ltr" style="unicode-bidi:isolate">+' + esc(waPhone(d)) + '</b></div>' +
    '<div class="chips wrap" id="wach" style="margin:10px 0 4px"></div><textarea id="watext" maxlength="1500" style="min-height:190px" placeholder="اكتب الرسالة..."></textarea>' +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn go" id="wago" onclick="waSend()">فتح واتساب</button></div>');
  waTpl(tpl ? tpl : isOver(d) || d._st == "expired" ? "over" : "soon");
}
function waTpl(k) {
  $("wach").innerHTML = WAK.map(function (x) { return '<button type="button" class="chip' + (x[0] == k ? " on" : "") + '" onclick="waTpl(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join("");
  $("watext").value = waText(k, find(WAM));
  if (k == "free") $("watext").focus();
}
function waSend() { window.open(waUrl(waPhone(find(WAM)), $("watext").value.trim()), "_blank"); closeModal(); }

// ---- the home page ----
function devsOf(f) { DF = f; DQ = ""; DDF = ""; DSHOW = 50; }
function goDevs(f) { go(TAB_DEV); devsOf(f); rD(); }
function rHome() {
  var c = counts(), n = function (x) { return Number(x).toLocaleString("en-US"); }, fresh = D.filter(isFresh).length, rows = [];
  var td = function (i, col, t, s, v, f) { if (v) rows.push('<button type="button" class="td" onclick="' + f + '"><i style="color:' + col + ';background:' + col + '1c">' + ic(i) + '</i><span><b>' + t + '</b><small>' + s + '</small></span><em style="background:' + col + '">' + n(v) + '</em></button>'); };
  var tn = TR.filter(function (x) { return x.status == "new"; });
  var wn = BADGE[TAB_WEB] || 0, rqSub = [tn.length ? "📱 " + tn.length + " من التطبيق" : "", wn ? "🌐 " + wn + " من الموقع" : ""].filter(Boolean).join(" · ");
  td("gift", "#c4121c", "طلبات جديدة", rqSub, tn.length + wn, "RQS='all';TRQ='new';go(TAB_TRY)");
  td("clock", "#a35f00", "تنتهي خلال يومين", "جدّدها قبل أن تنقطع", c.two, "goDevs('two')");
  td("bell", "#b02a58", "خلص اشتراكها", "الجهاز فعّال والاشتراك انتهى", c.over, "goDevs('over')");
  var gm = goneMap(), gn = 0, gk; for (gk in gm) gn++;
  td("eyeoff", "#5b6478", "أخدوا تجربة واختفوا", "ما فتحوا التطبيق من يومين", gn, "GOF='try';go(TAB_GONE)");
  td("warn", "#7a4fb5", "أعطال جديدة", "من أجهزة الزبائن", BADGE[TAB_FLT], "go(TAB_FLT)");
  td("newdev", "#2c6e7f", "أجهزة جديدة", "فتحت التطبيق ولم تُفعّل بعد", fresh, "go(TAB_NEW)");
  var st = function (v, t, f, col) { return '<button type="button" onclick="goDevs(\'' + f + '\')"><b' + (col ? ' style="color:' + col + '"' : "") + '>' + n(v) + '</b>' + t + '</button>'; };
  var ev = [];
  D.forEach(function (d) { ev.push([t0(d.created), d.note || d.mac, "جهاز جديد"]); });
  TR.forEach(function (x) { var d = find(x.mac) || {}; ev.push([t0(x.created), d.note || x.mac, "طلب تجربة " + (x.sname || "")]); if (x.status == "done") ev.push([t0(x.done), d.note || x.mac, "أخذ تجربة " + (x.sname || "")]); });
  WR.forEach(function (x) { ev.push([Number(x.ts) * 1000, "+" + x.phone, "طلب من الموقع"]); });
  ev = ev.filter(function (x) { return x[0] > 0 && x[0] <= Date.now(); }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 6);
  $("view").innerHTML = '<div id="home"><button type="button" class="srch" onclick="goDevs(\'all\');$(\'dq\').focus()">' + ic("search") + 'ابحث: اسم، رقم واتساب، ماك</button>' +
    '<h2>بحاجة لك اليوم</h2>' + (rows.length ? '<section>' + rows.join("") + '</section>' : '<section class="ok">✓ لا شيء ينتظرك الآن</section>') +
    '<h2>زبائنك</h2><div class="st">' + st(c.all, "كل الزبائن", "all") + st(c.online, "متصل الآن", "online", "#157a3c") + st(c.active, "فعّال", "active") + st(c.expired, "منتهي", "expired", "#c4121c") + '</div>' +
    (ev.length ? '<h2>آخر ما صار</h2><section class="log">' + ev.map(function (x) { return '<p><span><b>' + esc(x[1]) + '</b> ' + esc(x[2]) + '</span><small>' + ago(new Date(x[0]).toISOString()) + '</small></p>'; }).join("") + '</section>' : "") + '</div>';
}
// ---- the three kinds of requests in one place ----
var RSEG = [[TAB_TRY, "الطلبات"], [TAB_FLT, "الأعطال"]];
function rsegN(n) { return n == TAB_TRY ? (BADGE[TAB_TRY] || 0) + (BADGE[TAB_WEB] || 0) : BADGE[n] || 0; }
function isReq(n) { return n == TAB_TRY || n == TAB_WEB || n == TAB_FLT; }
function segHtml() { return RSEG.map(function (s) { return '<button type="button" class="' + (T == s[0] ? "on" : "") + '" onclick="go(' + s[0] + ')">' + s[1] + (rsegN(s[0]) ? " <b>" + rsegN(s[0]) + "</b>" : "") + '</button>'; }).join(""); }

shell();
// ---- «متصل الآن» must be true now ---------------------------------------------------------------------------------------
// While a list of devices is on the screen of a page that is in front, it is read again every two minutes: a device that comes and
// goes is seen to, and nothing is redrawn when nothing changed (the seller's list: sigD; the distributor's list is always drawn).
// Nothing is read while the page is hidden, while a change is being saved, or while a box inside the list is being typed in.
function typing() {
  var a = document.activeElement;
  if (!a || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
  var ids = ["dlist", "dopts", "dvlist", "one"];
  for (var i = 0; i < ids.length; i++) { var e = $(ids[i]); if (e && e.contains(a)) return true; }
  return false;
}
function keepFresh() {
  if (document.hidden || BUSY || typing()) return;
  if (ROLE == "dist") {
    if (DK && DVLOAD && !DVBUSY && $("dvlist") && Date.now() - DVLOAD > 100000) distLoad(true);
  } else if (PW && (isDevPage() || T == TAB_HOME || T == TAB_ONE) && DLOAD && Date.now() - DLOAD > 100000) {
    reloadD(true);
  }
}
setInterval(keepFresh, 30000);

if (ROLE == "dist") { if (DK) distLoad(); } else if (PW) loadAll();

// ---- v33 (Worker v37): the version of the app, the trial requests, the faults, the use of the free plan -------------------
// The version of the app on a device: apps from 2.0.9 say it (sub.av); 2.0.8 said only its model (sub.md); older ones neither.
function appVer(d) { var s = d.sub || {}; return s.av ? s.av : (s.md ? "2.0.8" : ""); }
function verCmp(a, b) {
  var x = String(a || "").split("."), y = String(b || "").split(".");
  for (var i = 0; i < Math.max(x.length, y.length); i++) { var p = parseInt(x[i] || "0", 10) || 0, q = parseInt(y[i] || "0", 10) || 0; if (p != q) return p < q ? -1 : 1; }
  return 0;
}
// "upd", "old", or "" (never seen: nothing to say)
function verState(d) {
  if (!d || !d.last_seen) return "";
  var v = appVer(d), want = (C && C.version) || "";
  if (!v) return "old";
  return !want || verCmp(v, want) >= 0 ? "upd" : "old";
}
// the top of the details of a device: what is copied most, and what the device is
// v58: the text is data of the button, never part of its code: a customer can send any text (a quote in it ran as code)
function copyBtn(t) { return '<button type="button" class="cpb" title="نسخ" data-c="' + esc(t) + '" onclick="copyText(this.dataset.c)">⧉</button>'; }
function infoBox(d) {
  var s = d.sub || {}, vs = verState(d), parts = [];
  if (s.md) parts.push("📱 " + esc(niceModel(s.md)));
  if (s.os) parts.push("أندرويد " + esc(s.os));
  var v = appVer(d);
  parts.push(v ? "نسخة التطبيق " + esc(v) : (d.last_seen ? "نسخة قديمة" : "لم يتصل بعد"));
  return '<div class="ibox"><div class="irow"><small>MAC</small><b class="mono">' + esc(d.mac) + '</b>' + copyBtn(d.mac) + '</div>' +
    (d.key ? '<div class="irow"><small>Device Key</small><b class="mono">' + esc(d.key) + '</b>' + copyBtn(d.key) + '</div>' : "") +
    '<div class="iline">' + parts.join(" · ") + (vs ? ' <span class="tag ' + (vs == "upd" ? "vok" : "vold") + '">' + (vs == "upd" ? "محدّث" : "غير محدّث") + '</span>' : "") + '</div></div>';
}

// the red numbers of the menu: the new trial requests and the faults not read yet
var BADGE = {}, TR = [], FL = [], TRLOAD = false, FLLOAD = false;
function badges() {
  if (ROLE != "admin") return;
  var a = api("/api/admin/trials").then(function (l) { TR = Array.isArray(l) ? l : []; TRLOAD = true; }, function () {});
  var b = api("/api/admin/faults").then(function (l) { FL = Array.isArray(l) ? l : []; FLLOAD = true; }, function () {});
  var c = api("/api/admin/webreq").then(function (o) { WR = (o && o.requests) || []; WT = (o && o.trials) || []; }, function () {});
  Promise.all([a, b, c]).then(function () {
    BADGE[TAB_WEB] = WR.filter(function (x) { return x.status == "new"; }).length;
    BADGE[TAB_TRY] = TR.filter(function (x) { return x.status == "new"; }).length;
    BADGE[TAB_FLT] = FL.filter(function (x) { return !x.seen; }).length;
    tabs();
    if (T == TAB_TRY && $("trlist")) listTry();
    if (T == TAB_HOME) rHome(); else if (isDevPage() && $("dlist") && !typing()) listD();
  });
}
// «طلبات الموقع»: the requests of renew.halepsat.org (its own database, read by the Worker). Its settings stay in renew's own page.
var WR = [], WT = [], WRQ = "new", WRN = "all", WM = {};
var WNE = { trial: ["تجربة 24 ساعة", "🎁"], renew: ["تجديد الاشتراك", "🔄"], "new": ["اشتراك جديد", "✨"], problem: ["عندي مشكلة", "🛠"], activate: ["تفعيل تطبيق", "📺"] };
var WSU = { shamna: "شامنا", look: "لوك", blue: "بلو", zain: "زين", "var": "فار", delta: "دلتا", temo: "تيمو", tango: "تانغو", neo: "نيو", and33: "أندرويد 33" };
var WDV = { android: "أندرويد", smart: "سمارت", iphone: "آيفون", laptop: "لابتوب" };
var WTP = { shamna: "http://shamna.org:2095/user_reseller.php?trial", look: "http://mobtv.world:2052/user_reseller?trial", blue: "http://cx-panel.xyz:2082/iptv/index.php/users/Form?t=add", zain: "http://cxpanel.cc:2082/iptv/index.php/users/Form?t=add", tango: "https://cms.tangoprohd.com/iptv/index.php/users/Form?t=add", "var": "http://vv-xo.online:2095/user_reseller?trial", temo: "https://panal777.com/en/subscriber/create/trial", neo: "https://cms-4k.net/index", delta: "https://cms-dlta4k.net/index.php/users/Form?t=add", and33: "http://nalinpanel.xyz:2082/iptv/index.php/users/Form?t=add" };
function wAgo(ts) { return ago(new Date(Number(ts) * 1000).toISOString()); }
function rWeb() {
  $("view").innerHTML = '<div id="wrbar"></div><div id="wrlist"><div class="card"><small class="hint">جارٍ التحميل...</small></div></div>' +
    '<div class="card"><small class="hint">إعدادات السيرفرات والتجربة التلقائية ← <a href="https://renew.halepsat.org/admin" target="_blank" rel="noopener">لوحة renew</a></small></div>';
  api("/api/admin/webreq").then(function (o) {
    WR = (o && o.requests) || []; WT = (o && o.trials) || [];
    BADGE[TAB_WEB] = WR.filter(function (x) { return x.status == "new"; }).length; tabs();
    if (T == TAB_WEB) listWeb();
  }).catch(function (e) {
    if (T != TAB_WEB) return;
    $("wrlist").innerHTML = '<div class="card"><small class="hint">' + (e && e.message === "404" ? "هذه الصفحة تعمل بعد تحديث الخادم." : "تعذّر الاتصال بالخادم") + '</small></div>';
  });
}
function wTrialOf(id) { for (var i = 0; i < WT.length; i++) if (WT[i].req_id == id && WT[i].ok) return WT[i]; return null; }
function wrCard(x) {
    var ne = WNE[x.need] || [x.need, "•"], tr = wTrialOf(x.id), info = [];
    if (x.sub) info.push('السيرفر: <b>' + esc(WSU[x.sub] || x.sub) + '</b>');
    if (x.device) info.push('الجهاز: ' + esc(WDV[x.device] || x.device));
    if (x.code) info.push('المستخدم: <b class="mono">' + esc(x.code) + '</b>');
    if (tr) info.push('انعطى: <b class="mono">' + esc(tr.username) + '</b>');
    var pill = x.status == "new" ? '<span class="pill wait">جديد</span>' : x.status == "contacted" ? '<span class="pill">تم التواصل</span>' :
      x.status == "auto" ? '<span class="pill">تجربة تلقائية</span>' : x.status == "dup" ? '<span class="pill off">مكرر</span>' : '<span class="pill">تم ✓</span>';
    var mac = x.mac ? '<div class="meta">التطبيق: <b>' + esc(x.app) + '</b></div><div class="meta">MAC: <b class="mono">' + esc(x.mac) + '</b> ' + copyBtn(x.mac) + '</div>' +
      (x.mkey ? '<div class="meta">Key: <b class="mono">' + esc(x.mkey) + '</b> ' + copyBtn(x.mkey) + '</div>' : '') : '';
    var trial = tr ? '<div class="meta">المستخدم <b class="mono">' + esc(tr.username) + '</b> ' + copyBtn(tr.username) + ' · كلمة السر <b class="mono">' + esc(tr.password) + '</b> ' + copyBtn(tr.password) + '</div>' : '';
    var quick = x.need == "trial" && x.status != "auto" && x.status != "done" && !tr ? '<div class="ibox" style="margin-top:8px">' +
      '<a class="btn" style="display:block;text-align:center;text-decoration:none" href="' + esc(WTP[x.sub] || "#") + '" target="_blank" rel="noopener">＋ افتح صفحة التجربة' + (x.sub ? " (" + esc(WSU[x.sub] || x.sub) + ")" : "") + '</a>' +
      '<div class="chips" style="margin:6px 0 0"><button type="button" class="chip' + (WM[x.id] ? "" : " on") + '" onclick="WM[' + x.id + ']=0;listWeb()">اسم مستخدم وكلمة مرور</button>' +
      '<button type="button" class="chip' + (WM[x.id] ? " on" : "") + '" onclick="WM[' + x.id + ']=1;listWeb()">رابط M3U</button></div>' +
      (WM[x.id] ? '<input type="text" id="wl' + x.id + '" class="mono" placeholder="http://..." autocomplete="off" autocapitalize="off">'
        : '<input type="text" id="wu' + x.id + '" class="mono" placeholder="المستخدم" autocomplete="off" autocapitalize="off">' +
          '<input type="text" id="wp' + x.id + '" class="mono" placeholder="كلمة السر" autocomplete="off" autocapitalize="off">') +
      '<button class="btn pri" style="width:100%;margin-top:6px" onclick="wSend(' + x.id + ')">أرسل البيانات للزبون على واتساب</button></div>' : '';
    return '<div class="card dev' + (IS.ids["w" + x.id] && IS.k == "rq" ? " sel" : "") + '"><div class="head">' + isChk("rq", "w" + x.id) + '<div class="names"><div style="font-weight:700;font-size:17px">' + ne[1] + ' ' + esc(ne[0]) + ' <span class="src web">🌐 من الموقع</span></div>' +
      '<small><span dir="ltr" style="unicode-bidi:isolate">+' + esc(x.phone) + '</span> · ' + esc(wAgo(x.ts)) + '</small></div>' + pill + '</div>' +
      (info.length ? '<div class="meta">' + info.join(" · ") + '</div>' : '') + mac + trial +
      (x.note ? '<div class="meta">ملاحظة: ' + esc(x.note) + '</div>' : '') + quick +
      '<div class="acts"><a class="btn go" href="https://wa.me/' + esc(x.phone) + '" target="_blank" rel="noopener">واتساب الزبون</a>' +
      (x.status == "new" ? '<button class="btn" onclick="wSet(' + x.id + ',\'contacted\')">تم التواصل</button>' : '') +
      (x.status == "new" || x.status == "contacted" ? '<button class="btn" onclick="wSet(' + x.id + ',\'done\')">تم ✓</button>' : '') + '</div></div>';
}
function wOf(id) { for (var i = 0; i < WR.length; i++) if (WR[i].id == id) return WR[i]; return null; }
function wSet(id, st) {
  return api("/api/admin/webreq", "PUT", { id: id, status: st }).then(function () {
    var x = wOf(id); if (x) x.status = st;
    BADGE[TAB_WEB] = WR.filter(function (y) { return y.status == "new"; }).length; tabs();
    if (T == TAB_TRY) listReq();
  }).catch(fail);
}
// the same message as renew's own page sends
function wSend(id) {
  var x = wOf(id); if (!x) return;
  var L = ["🎁 تجربتك المجانية من حلب سات", "السيرفر: " + (WSU[x.sub] || "")];
  if (WM[id]) {
    var m = $("wl" + id).value.trim();
    if (!/^https?:\/\/\S+$/i.test(m)) { say("الصق رابط M3U صحيح يبدأ بـ http"); return; }
    L.push("رابط M3U:", m);
  } else {
    var u = $("wu" + id).value.trim(), p = $("wp" + id).value.trim();
    if (!u || !p) { say("اكتب المستخدم وكلمة السر"); return; }
    L.push("المستخدم: " + u, "كلمة السر: " + p);
  }
  L.push("صالحة 24 ساعة ✅");
  if (x.device == "android") L.push("", "حمّل تطبيق HalebTV: https://get.halepsat.org");
  L.push("", "مع تحيات مركز حلب سات");
  window.open("https://wa.me/" + x.phone + "?text=" + encodeURIComponent(L.join("\n")), "_blank");
  if (x.status == "new") wSet(id, "contacted");
}
function fltCount(mac) { var n = 0; for (var i = 0; i < FL.length; i++) if (FL[i].mac == mac && !FL[i].seen) n++; return n; }

// «طلبات التجربة»: the app's «اطلب تجربة مجانية». «أضف التجربة» adds the subscription to the device on the server it chose
// (the app shows it by itself), and marks the request done.
var TRQ = "new", TRID = 0, TRT = "server";
function rTry() {
  $("view").innerHTML = '<div id="tgbox"></div><div id="trbar"></div><div id="trlist"><div class="card"><small class="hint">جارٍ التحميل...</small></div></div>';
  tgLoad();
  // the site's requests come with them (a site that cannot be read leaves the app's requests alone)
  var wr = api("/api/admin/webreq").then(function (o) {
    WR = (o && o.requests) || []; WT = (o && o.trials) || [];
    BADGE[TAB_WEB] = WR.filter(function (x) { return x.status == "new"; }).length;
  }, function () {});
  api("/api/admin/trials").then(function (l) {
    TR = Array.isArray(l) ? l : []; TRLOAD = true;
    BADGE[TAB_TRY] = TR.filter(function (x) { return x.status == "new"; }).length;
    return wr;
  }).then(function () {
    tabs();
    if (T == TAB_TRY) { listReq(); linkTrial(); }
  }).catch(function (e) {
    if (T != TAB_TRY) return;
    $("trlist").innerHTML = '<div class="card"><small class="hint">' + (e && e.message === "404" ? "هذه الصفحة تعمل بعد تحديث الخادم." : "تعذّر الاتصال بالخادم") + '</small></div>';
  });
}
function trCard(x) {
    var d = find(x.mac) || {}, place = placeOf({ country: x.country || d.country || "" }), note = x.note || d.note || "";
    var info = ['السيرفر: <b>' + esc(x.sname || plSrvName(x.server) || x.server) + '</b>'];
    if (x.md) info.push("📱 " + esc(niceModel(x.md)));
    if (place) info.push(place);
    var st = x.status == "done" ? '<span class="pill">تمّت ' + esc(ago(x.done)) + '</span>' : (x.status == "no" ? '<span class="pill off">مرفوض</span>' : '<span class="pill wait">جديد · ' + esc(ago(x.created)) + '</span>');
    return '<div class="card dev' + (IS.ids["t" + x.id] && IS.k == "rq" ? " sel" : "") + '"><div class="head">' + isChk("rq", "t" + x.id) + '<div class="names"><div class="mac">' + esc(x.mac) + ' ' + copyBtn(x.mac) + ' <span class="src app">📱 من التطبيق</span></div><small>' + (note ? esc(note) : "بدون ملاحظة") + '</small></div>' + st + '</div>' +
      (x.key ? '<div class="meta">Device Key: <b class="mono">' + esc(x.key) + '</b> ' + copyBtn(x.key) + '</div>' : "") +
      '<div class="meta">' + info.join(" · ") + '</div>' +
      (x.phone ? '<div class="meta">واتساب: <b class="mono" dir="ltr" style="unicode-bidi:isolate">' + esc(x.phone) + '</b></div>' : "") +
      (x.dname ? '<div class="meta dof">👤 تابع للموزع: <b>' + esc(x.dname + " (" + x.dcode + ")") + '</b>' + (x.dphone ? ' · <span class="mono" dir="ltr" style="unicode-bidi:isolate">+' + esc(x.dphone) + '</span>' : "") + '</div>' : "") +
      '<div class="meta">' + (x.before ? "طلب تجربة قبل هيك " + x.before + " مرة" : "أول طلب لهالجهاز") + '</div>' +
      (x.status == "done" && Date.now() < Date.parse(x.done) + DAY ? '<div class="meta">⏰ تنتهي التجربة ' + fmt(new Date(Date.parse(x.done) + DAY).toISOString()) + ' · رسالة تلقائية قبلها بنصف ساعة</div>' : "") +
      (d.msg && d.msg.text ? '<div class="msgnow"><b>✉ آخر رسالة أرسلتها (' + esc(ago(new Date(Number(d.msg.id)).toISOString())) + '):</b>' + esc(MSGSHOW(d)) + '</div>' : "") +
      '<div class="acts">' + (x.status == "new" ? '<button class="btn pri" onclick="tryAdd(' + x.id + ')">＋ أضف التجربة</button><button class="btn" onclick="trySet(' + x.id + ',\'no\')">رفض</button>' : '') +
      (msgOk() ? '<button class="btn" onclick="tryMsg(' + x.id + ')">✉ أرسل رسالة للجهاز</button>' : '') +
      (x.dphone ? '<a class="btn go" style="text-decoration:none" target="_blank" rel="noopener" href="' + esc(waUrl(x.dphone, tryFwd(x, note))) + '">↪ حوّل للموزع</a>' : "") +
      '<button class="btn" onclick="tryDev(\'' + x.mac + '\')">الجهاز</button>' +
      (x.status != "new" ? '<button class="btn x" onclick="tryDel(' + x.id + ')">حذف</button>' : '') + '</div></div>';
}

// v51 (the owner, 2026-12-20: «ليش مو مدموج طلبات الموقع وطلبات اللوحة»): the requests of the app and of the site in one list, newest first,
// each with its mark «📱 من التطبيق» / «🌐 من الموقع» and its own buttons. RQS = which source, TRQ = new / done / all.
var RQS = "all";
function rqSt(x, web) {
  if (!web) return x.status == "new" ? "new" : "done";
  return x.status == "new" || x.status == "contacted" ? "new" : "done";
}
function listReq() {
  if (!$("trlist")) return;
  var all = TR.map(function (x) { return { w: 0, x: x, t: Date.parse(x.created) || 0 }; }).concat(WR.map(function (x) { return { w: 1, x: x, t: Number(x.ts) * 1000 || 0 }; }));
  var bySrc = all.filter(function (r) { return RQS == "all" || (RQS == "web") == !!r.w; });
  var nNew = bySrc.filter(function (r) { return rqSt(r.x, r.w) == "new"; }).length;
  var na = TR.filter(function (x) { return x.status == "new"; }).length, nw = WR.filter(function (x) { return x.status == "new"; }).length;
  var chip = function (v, q, label, f) { return '<button type="button" class="chip' + (v == q ? " on" : "") + '" onclick="' + f + '=\'' + q + '\';isEnd();bulkBar();listReq()">' + label + '</button>'; };
  var h = '<div class="chips">' + chip(RQS, "all", "الكل" + (na + nw ? " <b>" + (na + nw) + "</b>" : ""), "RQS") + chip(RQS, "app", "📱 من التطبيق" + (na ? " <b>" + na + "</b>" : ""), "RQS") +
    chip(RQS, "web", "🌐 من الموقع" + (nw ? " <b>" + nw + "</b>" : ""), "RQS") + '</div>' +
    '<div class="chips">' + chip(TRQ, "new", "جديدة <b>" + nNew + "</b>", "TRQ") + chip(TRQ, "done", "تمّت", "TRQ") + chip(TRQ, "all", "الكل", "TRQ") + '</div>';
  if (RQS == "web") {
    h += '<div class="chips">' + chip(WRN, "all", "كل الأنواع", "WRN");
    [["trial", "تجربة"], ["renew", "تجديد"], ["new", "جديد"], ["problem", "مشكلة"], ["activate", "تفعيل"]].forEach(function (k) { h += chip(WRN, k[0], k[1], "WRN"); });
    h += '</div>';
  }
  var l = bySrc.filter(function (r) { return (TRQ == "all" || rqSt(r.x, r.w) == TRQ) && (!r.w || RQS != "web" || WRN == "all" || r.x.need == WRN); })
    .sort(function (a, b) { return b.t - a.t; });
  ISV.rq = l.map(function (r) { return (r.w ? "w" : "t") + r.x.id; });
  $("trbar").innerHTML = h + '<div class="ishead">' + isHead("rq") + '</div>';
  $("trlist").innerHTML = l.length ? l.map(function (r) { return r.w ? wrCard(r.x) : trCard(r.x); }).join("") :
    '<div class="card"><small class="hint">' + (all.length ? "لا يوجد هنا شيء." : "لم يصل أي طلب بعد. تصل من زر «اطلب تجربة مجانية» في التطبيق ومن موقع التجديد.") + '</small></div>';
}
function listTry() { listReq(); }
function listWeb() { listReq(); }
// the request for his distributor, as a WhatsApp message (the Telegram button of the Worker sends the same)
function tryFwd(x, note) {
  var l = ["مرحباً " + x.dname + "،", "زبونك طلب تجربة مجانية من التطبيق:", "السيرفر: " + (x.sname || ""), "MAC: " + x.mac];
  if (note) l.push("الاسم: " + note);
  if (x.phone) l.push("واتساب الزبون: " + x.phone);
  return l.join("\n");
}
function trOf(id) { for (var i = 0; i < TR.length; i++) if (TR[i].id == id) return TR[i]; return null; }
function trySet(id, st) {
  return api("/api/admin/trials", "PUT", { id: id, status: st }).then(function () {
    var x = trOf(id); if (x) { x.status = st; x.done = new Date().toISOString(); }
    BADGE[TAB_TRY] = TR.filter(function (y) { return y.status == "new"; }).length; tabs();
    if (T == TAB_TRY) listTry();
  }).catch(fail);
}
function tryDel(id) {
  if (!confirm("حذف هذا الطلب؟")) return;
  api("/api/admin/trials?id=" + id, "DELETE").then(function () { TR = TR.filter(function (x) { return x.id != id; }); listTry(); }).catch(fail);
}
function tryDev(mac) { openOne(mac); }
// the page of the server where the seller makes the trial, by the id of the server (the Worker has the same for Telegram: TR_PAGES)
var TRPG = { "1795411085883": "shamna", "1795415905772": "look", "1795414703732": "blue", "1795416019044": "zain", "1795415929601": "tango", "1": "var",
  "1795415945481": "temo", "1795416003683": "neo", "1795415966469": "delta", "1795416045593": "and33" };
// the trial is given as a user name and a password on the chosen server, or as an M3U link (the owner, 2026-12-14)
function tryAdd(id, t) {
  var x = trOf(id); if (!x) return;
  // the message goes with the trial (v46): what he changed in it stays when he touches the other way of adding
  var mo = t && TRID == id ? $("trmsg") : null, mt = mo ? mo.value : tryText("added", x), mon = mo ? $("trmon").checked : true;
  TRID = id; TRT = t || "server";
  var tab = function (k, label) { return '<button type="button" class="chip' + (TRT == k ? " on" : "") + '" onclick="tryAdd(' + id + ',\'' + k + '\')">' + label + '</button>'; };
  modal('<h3 style="margin:0 0 6px">＋ أضف التجربة</h3><div class="meta">على <b class="mono">' + esc(x.mac) + '</b> · سيرفر <b>' + esc(x.sname || plSrvName(x.server)) + '</b></div>' +
    (TRPG[x.server] ? '<a class="btn" id="trweb" style="display:block;text-align:center;text-decoration:none;margin-top:10px" href="' + esc(WTP[TRPG[x.server]]) + '" target="_blank" rel="noopener">🌐 افتح موقع ' + esc(x.sname || plSrvName(x.server)) + '</a>' : "") +
    '<div class="chips" style="margin:8px 0 2px">' + tab("server", "اسم مستخدم وكلمة مرور") + tab("m3u", "رابط M3U") + '</div>' +
    (TRT == "m3u" ? '<label>رابط M3U</label><input type="text" id="trl" class="mono" autocomplete="off" autocapitalize="off" placeholder="http://...">'
      : '<label>اسم المستخدم</label><input type="text" id="tru" class="mono" autocomplete="off" autocapitalize="off">' +
        '<label>كلمة المرور</label><input type="text" id="trp" class="mono" autocomplete="off" autocapitalize="off">') +
    '<div class="meta" style="margin-top:8px">تنضاف كاشتراك «تجربة» على هالجهاز، والتطبيق بيشغّلها لحالو خلال دقائق.</div>' +
    (msgOk() ? '<label class="chk" id="trml" style="display:flex;align-items:center;gap:8px;margin-top:12px"><input type="checkbox" id="trmon" style="width:20px;height:20px;flex:none;margin:0"' + (mon ? " checked" : "") + ' onchange="tryMon()"><span>✉ أرسل هالرسالة مع التجربة</span></label>' +
      '<textarea id="trmsg" maxlength="1000" style="min-height:150px;margin-top:6px"></textarea>' : "") +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn pri" id="trgo" onclick="trySave()"></button></div>');
  if ($("trmsg")) $("trmsg").value = mt;
  tryMon();
  var t = $(TRT == "m3u" ? "trl" : "tru"); if (t) t.focus();
}
function tryMon() {
  var on = $("trmon") && $("trmon").checked;
  if ($("trmsg")) $("trmsg").style.display = on ? "" : "none";
  $("trgo").textContent = on ? "حفظ وإرسال الرسالة" : "حفظ بدون رسالة";
}
function trySave() {
  var x = trOf(TRID); if (!x) return;
  var d = find(x.mac);
  if (!d) { say("الجهاز مو موجود بالقائمة، حدّث القائمة وجرّب"); return; }
  var e = TRT == "m3u" ? subEntry("a", d, { id: "", type: "m3u", name: "تجربة", url: $("trl").value })
    : subEntry("a", d, { id: "", type: "server", name: "تجربة", server: x.server, user: $("tru").value, pass: $("trp").value, url: "" });
  if (!e) return;
  var text = $("trmon") && $("trmon").checked ? $("trmsg").value.trim() : "", sent = null;
  if ($("trmon") && $("trmon").checked && !text) { say("اكتب الرسالة أو شيل الإشارة عنها"); return; }
  var b = $("trgo"); if (b) b.disabled = true;
  var list = d.playlists.concat([e]);
  subPut("a", d, list).then(function () {
    d.playlists = list; d.mine = true;
    // the trial is saved: a message that fails must not make him add it a second time
    if (text) return msgPut([x.mac], text).then(function (r) { sent = !!(r && r.changed); }, function () { sent = false; });
  }).then(function () {
    return trySet(x.id, "done");
  }).then(function () {
    closeModal();
    say(sent ? "انضافت التجربة ووصلت الرسالة للجهاز ✓" : sent === false ? "انضافت التجربة، بس الرسالة ما انبعتت: ابعتها من زر «✉ أرسل رسالة للجهاز»" : "تمت إضافة التجربة على الجهاز");
  }).catch(function (er) { if (b) b.disabled = false; fail(er); });
}

// v37: a message to the device of a trial request, with ready texts (the owner, 2026-12-15). It goes the way of every message to a
// device (/api/admin/message), so the app shows it once with «تمام». The text can be changed before it is sent.
var TMID = 0;
var TMSG = [["added", "✅ تمت الإضافة"], ["got", "📩 استلمنا الطلب"], ["ending", "⏰ قاربت على الانتهاء"], ["ended", "🔔 انتهت التجربة"], ["other", "🔄 اختر سيرفراً آخر"], ["no", "🚫 اعتذار"], ["free", "✏️ رسالة من عندك"]];
function tryText(k, x) {
  var srv = x.sname || plSrvName(x.server) || "", on = srv ? " على سيرفر «" + srv + "»" : "", 
    // the customer of a distributor is sent to his distributor, like the QR code of the app and the automatic message
    ph = String((x.dphone && (dsFind(x.dist) || {}).active !== false ? x.dphone : "") || (C && C.contactPhone) || "").replace(/[^0-9]/g, "");
  var wa = ph ? " عبر واتساب:\n\u200e+" + ph : " عبر واتساب.", bye = "\n\nمع تحيات مركز حلب سات";
  if (k == "added") return trialWords(on);
  if (k == "got") return "أهلاً بك 🌟\nاستلمنا طلب التجربة المجانية" + on + "، وسيتم تفعيلها على جهازك في أقرب وقت.\n\nللاستفسار تواصل معنا" + wa + bye;
  if (k == "ending") return "تجربتك المجانية" + on + " قاربت على الانتهاء ⏰\nحتى لا تنقطع عنك المشاهدة، ثبّت اشتراكك الآن بالتواصل معنا" + wa + bye;
  if (k == "ended") return "انتهت تجربتك المجانية" + on + ".\nنتمنى أن تكون الخدمة قد نالت إعجابك.\n\nللاشتراك ومعرفة الباقات المتوفرة تواصل معنا" + wa + bye;
  if (k == "other") return "أهلاً بك 🌟\nالتجربة المجانية" + on + " غير متاحة حالياً.\nتواصل معنا لنجهّز لك تجربة على سيرفر آخر" + wa + bye;
  if (k == "no") return "أهلاً بك،\nنعتذر، لم نتمكن من تفعيل التجربة المجانية على جهازك.\n\nللاستفسار أو الاشتراك تواصل معنا" + wa + bye;
  return "";
}
function tryMsg(id) {
  var x = trOf(id); if (!x) return;
  TMID = id;
  modal('<h3 style="margin:0 0 6px">✉ رسالة إلى الجهاز</h3><div class="meta"><b class="mono">' + esc(x.mac) + '</b> · سيرفر <b>' + esc(x.sname || plSrvName(x.server)) + '</b></div>' +
    '<div class="chips wrap" id="tmch" style="margin:10px 0 4px"></div>' +
    '<textarea id="msgtext" maxlength="1000" style="min-height:210px" placeholder="اكتب الرسالة..."></textarea>' +
    '<div class="meta">بتقدر تعدّل النص قبل الإرسال. تظهر للزبون داخل التطبيق مرة واحدة مع زر «تمام».</div>' +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn pri" id="msggo" onclick="tryMsgSend()">إرسال</button></div>');
  tryTpl(x.status == "done" ? "added" : (x.status == "no" ? "no" : "got"));
}
function tryTpl(k) {
  var x = trOf(TMID), t = $("msgtext"); if (!x || !t) return;
  $("tmch").innerHTML = TMSG.map(function (m) { return '<button type="button" class="chip' + (m[0] == k ? " on" : "") + '" onclick="tryTpl(\'' + m[0] + '\')">' + m[1] + '</button>'; }).join("");
  t.value = tryText(k, x); t.scrollTop = 0;
  if (k == "free") t.focus();
}
function tryMsgSend() {
  var x = trOf(TMID), t = $("msgtext"), text = t ? t.value.trim() : "";
  if (!x) return;
  if (!text) { say("اكتب الرسالة أولاً"); return; }
  var b = $("msggo"); if (b) b.disabled = true;
  msgPut([x.mac], text).then(function (r) {
    if (!r || !r.changed) { if (b) b.disabled = false; say("الجهاز غير موجود في القائمة، لم تُرسل الرسالة"); return; }
    closeModal(); if (T == TAB_TRY) listTry(); say("تم إرسال الرسالة للجهاز ✓");
  }).catch(function (e) {
    if (b) b.disabled = false;
    if (e && e.message === "503") say("الرسائل غير مفعّلة بعد على الخادم"); else fail(e);
  });
}

// «الأعطال»: what the apps reported by themselves. Nothing of this is shown to the customer.
var FLQ = "all";
var FLK = { freeze: "الصورة علقت والصوت شغال", error: "القناة ما اشتغلت", vlc: "انتقل لـ VLC", crash: "التطبيق سكّر لحالو", other: "عطل آخر" };
function rFlt() {
  $("view").innerHTML = '<div id="flbar"></div><div id="fllist"><div class="card"><small class="hint">جارٍ التحميل...</small></div></div>';
  api("/api/admin/faults").then(function (l) {
    FL = Array.isArray(l) ? l : []; FLLOAD = true;
    if (T == TAB_FLT) listFlt();
    // opening the page reads them: the red number goes
    if (FL.some(function (f) { return !f.seen; })) api("/api/admin/faults", "PUT", { all: true, seen: true }).then(function () {
      FL.forEach(function (f) { f._new = !f.seen; f.seen = true; }); BADGE[TAB_FLT] = 0; tabs();
    }, function () {});
  }).catch(function (e) {
    if (T != TAB_FLT) return;
    $("fllist").innerHTML = '<div class="card"><small class="hint">' + (e && e.message === "404" ? "هذه الصفحة تعمل بعد تحديث الخادم." : "تعذّر الاتصال بالخادم") + '</small></div>';
  });
}
function listFlt() {
  var n = {};
  FL.forEach(function (f) { n[f.kind] = (n[f.kind] || 0) + 1; });
  var chip = function (q, label) { return '<button type="button" class="chip' + (FLQ == q ? " on" : "") + '" onclick="FLQ=\'' + q + '\';listFlt()">' + label + '</button>'; };
  var h = chip("all", "الكل <b>" + FL.length + "</b>");
  Object.keys(FLK).forEach(function (k) { if (n[k]) h += chip(k, FLK[k] + " <b>" + n[k] + "</b>"); });
  $("flbar").innerHTML = '<div class="chips">' + h + '</div>';
  var l = FL.filter(function (f) { return FLQ == "all" || f.kind == FLQ; });
  ISV.fl = l.map(function (f) { return String(f.id); });
  $("flbar").insertAdjacentHTML("beforeend", '<div class="ishead">' + isHead("fl") + '</div>');
  if (!l.length) { $("fllist").innerHTML = '<div class="card"><small class="hint">' + (FL.length ? "لا يوجد هنا شيء." : "ما في أعطال. التطبيق (من نسخة 2.0.9) بيبعت العطل لحالو لما يصير.") + '</small></div>'; return; }
  $("fllist").innerHTML = l.map(function (f) {
    var d = find(f.mac) || {}, note = f.note || d.note || "", place = placeOf({ country: f.country || d.country || "" });
    var info = [];
    if (f.md || (d.sub && d.sub.md)) info.push("📱 " + esc(niceModel(f.md || d.sub.md)));
    if (f.av) info.push("نسخة " + esc(f.av));
    if (f.np) info.push("▶ " + esc(f.np));
    if (place) info.push(place);
    return '<div class="card dev' + (IS.ids[f.id] && IS.k == "fl" ? " sel" : "") + '"><div class="head">' + isChk("fl", f.id) + '<div class="names"><div class="mac">' + esc(f.mac) + '</div><small>' + (note ? esc(note) : "بدون ملاحظة") + '</small></div>' +
      '<span class="pill wait">' + esc(ago(f.created)) + '</span></div>' +
      '<div class="meta"><span class="tag vold">' + esc(FLK[f.kind] || f.kind) + '</span>' + (f.n > 1 ? ' <b>×' + f.n + '</b>' : '') + (f._new ? ' <span class="tag">جديد</span>' : '') + '</div>' +
      (f.text ? '<div class="meta">' + esc(f.text) + '</div>' : "") +
      (info.length ? '<div class="meta">' + info.join(" · ") + '</div>' : "") +
      '<div class="acts"><button class="btn" onclick="fltCopy(' + f.id + ')">📋 نسخ التقرير</button><button class="btn" onclick="tryDev(\'' + f.mac + '\')">الجهاز</button>' +
      '<button class="btn x" onclick="fltDel(' + f.id + ')">مسح</button></div></div>';
  }).join("") + '<button class="btn x" style="width:100%;margin-bottom:12px" onclick="fltDelAll()">🗑 مسح الكل</button>';
}
function flOf(id) { for (var i = 0; i < FL.length; i++) if (FL[i].id == id) return FL[i]; return null; }
function fltCopy(id) {
  var f = flOf(id); if (!f) return;
  var d = find(f.mac) || {};
  copyText(["عطل من تطبيق HALEB-TV", "MAC: " + f.mac, "النوع: " + (FLK[f.kind] || f.kind) + (f.n > 1 ? " ×" + f.n : ""), f.text ? "التفاصيل: " + f.text : "",
    "الجهاز: " + niceModel(f.md || (d.sub && d.sub.md) || "?"), "نسخة التطبيق: " + (f.av || appVer(d) || "?"), f.np ? "كان شغال: " + f.np : "",
    "أول مرة: " + fmt(f.first), "آخر مرة: " + fmt(f.created)].filter(Boolean).join("\n"));
}
function fltDel(id) {
  api("/api/admin/faults?id=" + id, "DELETE").then(function () { FL = FL.filter(function (f) { return f.id != id; }); listFlt(); }).catch(fail);
}
function fltDelAll() {
  if (!confirm("مسح كل الأعطال؟")) return;
  api("/api/admin/faults?all=1", "DELETE").then(function () { FL = []; listFlt(); say("تم المسح"); }).catch(fail);
}

// the use of the free plan today, at the top of «أجهزة جديدة» (read at most every 10 minutes)
var USE = null, USEAT = 0, USEBUSY = false;
function usageBox() {
  if (ROLE != "admin") return "";
  if (!USEBUSY && Date.now() - USEAT > 600000) {
    USEBUSY = true;
    api("/api/admin/usage").then(function (u) { USE = u; }, function () { USE = { ok: false, error: "x" }; }).then(function () {
      USEBUSY = false; USEAT = Date.now(); var b = $("usage"); if (b) b.innerHTML = usageBox();
    });
  }
  if (!USE) return "";
  if (!USE.ok && USE.need == "token") return '<div class="card use"><div class="row" style="justify-content:space-between"><b>📊 استهلاك اليوم</b><button class="btn sm" onclick="useKey()">إضافة مفتاح القراءة</button></div><small class="hint">يحتاج مفتاح قراءة فقط من حساب كلاودفلير، مرة وحدة.</small></div>';
  if (!USE.ok) return "";
  var L = USE.limits, row = function (lab, n, m) {
    var pc = Math.min(100, n / m * 100), col = pc >= 80 ? "#c4121c" : (pc >= 50 ? "#c77a06" : "#1e8a4a");
    return '<div class="ln"><span>' + lab + '</span><b class="mono">' + n.toLocaleString("en") + ' / ' + m.toLocaleString("en") + '</b></div><div class="pb"><i style="width:' + Math.max(pc, 1) + '%;background:' + col + '"></i></div>';
  };
  var top = Math.max(USE.requests / L.requests, USE.rowsRead / L.rowsRead, USE.rowsWritten / L.rowsWritten);
  return '<div class="card use"><b>📊 استهلاك اليوم <small class="hint">(الخطة المجانية)</small></b>' +
    row("الطلبات", USE.requests, L.requests) + row("قراءة قاعدة البيانات", USE.rowsRead, L.rowsRead) + row("كتابة قاعدة البيانات", USE.rowsWritten, L.rowsWritten) +
    '<small class="hint">' + (top >= 0.8 ? "⚠ قربنا من الحد" : "كلو تمام ✓") + ' · بيتحدّث كل 10 دقايق · اليوم حسب توقيت UTC</small></div>';
}
function useKey() {
  modal('<h3 style="margin:0 0 6px">مفتاح قراءة الاستهلاك</h3><div class="meta" style="line-height:1.8">' +
    '1. افتح dash.cloudflare.com ← صورتك فوق ← <b>My Profile</b> ← <b>API Tokens</b> ← <b>Create Token</b>.<br>' +
    '2. اختار <b>Create Custom Token</b>، والصلاحية: <b>Account</b> · <b>Account Analytics</b> · <b>Read</b> بس.<br>' +
    '3. اضغط Continue ← Create Token، وانسخ المفتاح والصقه هون.</div>' +
    '<input type="text" id="cftok" class="mono" autocomplete="off" placeholder="المفتاح">' +
    '<div class="meta">المفتاح بيقدر يقرأ الأرقام بس، وما بيقدر يغيّر شي.</div>' +
    '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn pri" onclick="useKeySave()">حفظ</button></div>');
}
function useKeySave() {
  var t = ($("cftok").value || "").trim();
  if (!t) { say("الصق المفتاح أولاً"); return; }
  api("/api/admin/usage", "PUT", { token: t }).then(function () {
    closeModal(); USEAT = 0; USE = null; var b = $("usage"); if (b) b.innerHTML = usageBox(); say("تم الحفظ");
  }).catch(fail);
}


// v35 (Worker v42): a Telegram message to the seller for each trial request, through his own bot
var TG = null, TGEDIT = false;
function tgLoad() {
  api("/api/admin/telegram").then(function (j) { TG = j; tgDraw(); }, function () { TG = null; var b = $("tgbox"); if (b) b.innerHTML = ""; });
}
function tgDraw() {
  var b = $("tgbox"); if (!b || !TG) return;
  if (TG.set && !TGEDIT) {
    b.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>🔔 إشعارات تلغرام: <span style="color:#0a5a2a">شغّالة</span></b>' +
      '<small class="hint">' + (TG.name ? "توصل لـ " + esc(TG.name) : "") + '</small></div>' +
      '<div class="acts"><button class="btn" onclick="tgTest()">إرسال تجربة</button><button class="btn" onclick="TGEDIT=true;tgDraw()">تغيير البوت</button><button class="btn x" onclick="tgOff()">إيقاف</button></div></div>';
    return;
  }
  b.innerHTML = '<div class="card"><b>🔔 إشعارات تلغرام</b><div class="meta" style="line-height:1.8">كل طلب تجربة بيوصلك رسالة على تلغرام.<br>' +
    '1. اعمل بوت من <b>@BotFather</b> بالأمر <b class="mono">/newbot</b> وانسخ المفتاح.<br>2. افتح البوت الجديد واضغط <b>Start</b>.<br>3. الصق المفتاح هون واضغط «ربط».</div>' +
    '<input type="text" id="tgtok" class="mono" autocomplete="off" autocapitalize="off" placeholder="123456789:AA...">' +
    '<div class="acts"><button class="btn pri" id="tggo" onclick="tgSave()">ربط</button>' + (TG.set ? '<button class="btn" onclick="TGEDIT=false;tgDraw()">إلغاء</button>' : '') + '</div></div>';
}
function tgSave() {
  var t = ($("tgtok").value || "").trim();
  if (!t) { say("الصق مفتاح البوت أولاً"); return; }
  var b = $("tggo"); if (b) b.disabled = true;
  api("/api/admin/telegram", "PUT", { token: t }).then(function (j) {
    if (b) b.disabled = false;
    if (j && j.ok) { TGEDIT = false; say("تم الربط ✓ وصلتك رسالة على تلغرام"); tgLoad(); return; }
    if (j && j.error == "start") { say("افتح البوت" + (j.bot ? " @" + j.bot : "") + " واضغط Start، وبعدين اضغط «ربط» كمان مرة"); return; }
    if (j && j.error == "token") { say("المفتاح غلط، انسخو كامل من BotFather"); return; }
    say("ما زبط الربط، جرّب كمان مرة");
  }).catch(function (e) { if (b) b.disabled = false; say(e && e.message == "400" ? "المفتاح غلط، انسخو كامل من BotFather" : "ما زبط الربط، جرّب كمان مرة"); });
}
function tgTest() {
  api("/api/admin/telegram/test", "POST", {}).then(function (j) { say(j && j.ok ? "انبعتت رسالة تجربة ✓" : "ما وصلت، جرّب تربط البوت من جديد"); }).catch(fail);
}
function tgOff() {
  if (!confirm("إيقاف إشعارات تلغرام؟")) return;
  api("/api/admin/telegram", "PUT", { token: "" }).then(function () { TGEDIT = false; tgLoad(); say("توقفت الإشعارات"); }).catch(fail);
}

// ---- v54 (ideas from the Hot Player panel, the owner 2026-12-21): «⋯» on every line, the quick subscription, the activity log ----
// «⋯»: every command of a customer in one small menu beside his line, without opening his page
var RMM = "";
function rowMenu(ev, m) {
  ev.stopPropagation();
  var d = find(m);
  if (!d) return;
  rmClose();
  RMM = m;
  var k = "'" + m + "'", st = d._st;
  var it = function (i, t, f, c) { return '<button type="button"' + (c ? ' class="' + c + '"' : "") + ' onclick="rmClose();' + f + '"><span>' + i + '</span>' + t + '</button>'; };
  var h = '<div class="rmh"><b>' + esc(d.note || "بدون اسم") + '</b><small class="mono">' + esc(m) + '</small></div>' +
    (st == "stopped" ? it("▶", "تشغيل الجهاز", "startD(" + k + ")") : '<button type="button" onclick="rmExt(' + k + ')"><span>⏩</span>' + (st == "active" ? "تمديد التطبيق" : "تفعيل التطبيق") + '</button>') +
    it("⚡", "اشتراك سريع", "qsOpen(" + k + ")") +
    (msgOk() ? it("✉", "رسالة", "msgOpen([" + k + "])") : "") +
    it("💬", "واتساب الزبون", "rmWa(" + k + ")") +
    (DSOK ? it("⇄", "نقل لموزع", "moveOpen([" + k + "])") : "") +
    it("⧉", "نسخ الماك", "copyText(" + k + ")") +
    it("👁", "فتح صفحة الزبون", "openOne(" + k + ")") +
    it("🗑", "حذف", "delD(" + k + ")", "x");
  var box = document.createElement("div");
  box.id = "rmenu"; box.className = "rmenu"; box.innerHTML = h;
  document.body.appendChild(box);
  rmPlace(ev.currentTarget || ev.target);
  bk(function () { return !!$("rmenu"); }, rmClose);
}
function rmPlace(btn) {
  var box = $("rmenu");
  RMY = window.scrollY;
  if (!box || !btn) return;
  var r = btn.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
  var left = Math.max(8, Math.min(r.left, vw - w - 8)), top = r.bottom + 4;
  if (top + h > vh - 8) top = Math.max(8, r.top - h - 4);
  box.style.left = left + "px"; box.style.top = top + "px";
}
function rmClose() { var b = $("rmenu"); if (b) b.parentNode.removeChild(b); }
document.addEventListener("click", function (e) { var b = $("rmenu"); if (b && !b.contains(e.target)) rmClose(); }, true);
// a real scroll closes the menu; the small move of the page that brings a line into sight does not
var RMY = 0;
window.addEventListener("scroll", function () { if ($("rmenu") && Math.abs(window.scrollY - RMY) > 80) rmClose(); }, { passive: true });
// «تمديد»: the lengths in the same menu
function rmExt(m) {
  var b = $("rmenu"), d = find(m);
  if (!b || !d) return;
  var k = "'" + m + "'";
  b.innerHTML = '<div class="rmh"><b>' + (d._st == "active" ? "تمديد بـ" : "تفعيل لمدة") + '</b><small>' + esc(d.note || m) + '</small></div>' +
    (isEver(d) ? '<div class="rmh"><small>♾ تفعيل هذا الجهاز دائم. لتغييره اختر تاريخ الانتهاء من صفحته.</small></div>' :
    LENGTHS.map(function (x) { return '<button type="button" onclick="rmClose();addDays(' + k + ',' + x[0] + ')"><span>⏩</span>' + x[1] + '</button>'; }).join("") +
    '<button type="button" onclick="rmClose();everD(' + k + ')"><span>♾</span>دائم</button>') +
    '<button type="button" onclick="rmClose()"><span>✕</span>إلغاء</button>';
}
function rmWa(m) {
  var d = find(m);
  if (!d) return;
  if (!d.phone || !waPhone(d)) { say(d.phone ? "أضف رمز البلد لرقم الزبون من صفحته" : "ما في رقم واتساب لهالزبون، ضيفه من صفحته"); openOne(m); return; }
  waOpen(m);
}
// «⚡ اشتراك سريع»: the form of a new subscription (with its message, v48) in a window over the list; saved, it closes by itself
var QSUB = "", QSW = "a";
function qsOpen(m, w) {
  w = w || "a";
  var d = subDev(w, m);
  if (!d || d._busy) return;
  if (d.playlists.length >= MAXPL) { say("وصل هالجهاز للحد الأقصى من الاشتراكات"); return; }
  SUBF[m] = { id: "", type: plServers().length ? "server" : "m3u", name: "", server: "", user: "", pass: "", url: "" };
  modal('<div id="qsb"></div>');
  QSUB = m; QSW = w;
  $("modal").classList.add("sheet");
  qsDraw();
}
function qsDraw() {
  var d = subDev(QSW, QSUB), b = $("qsb");
  if (!d || !b) return;
  b.innerHTML = '<div class="grab"></div><h3 style="margin:0">⚡ اشتراك سريع' + (d.note ? " · " + esc(d.note) : "") + '</h3><div class="meta mono" style="margin:2px 0 8px">' + esc(d.mac) + '</div>' + subForm(QSW, d);
}
// «سجل النشاط» (Worker v60): who did what, to which device, and when
var LG = null, LGW = "all", LGK = "all", LGQ = "", LGN = 60, LGEND = false;
var LGKINDS = {
  add: ["➕", "#fde3e3", "جهاز جديد"], ext: ["⏩", "#d9f2e0", "تمديد"], cut: ["⏪", "#fff2d6", "تقصير التفعيل"], stop: ["⏸", "#fde3e3", "إيقاف الجهاز"], start: ["▶", "#d9f2e0", "تشغيل الجهاز"],
  sub: ["➕", "#e1ebff", "اشتراك"], unsub: ["🗑", "#fde3e3", "حذف اشتراك"], move: ["⇄", "#e4ecfa", "نقل"], join: ["🔗", "#e4ecfa", "انضم لموزع"], del: ["🗑", "#fde3e3", "حذف جهاز"],
  msg: ["✉", "#fff2d6", "رسالة"], msgdel: ["✉", "#eef1f8", "مسح رسالة"], pin: ["🔑", "#eef1f8", "تصفير رمز الباقات"], points: ["⭐", "#fff2d6", "نقاط"],
  dist_new: ["👤", "#e4ecfa", "موزع جديد"], dist_edit: ["👤", "#eef1f8", "تعديل موزع"], dist_del: ["👤", "#fde3e3", "حذف موزع"]
};
var LGKF = [["all", "الكل"], ["ext", "تمديد", ["ext", "cut", "start"]], ["sub", "اشتراكات", ["sub", "unsub"]], ["move", "نقل", ["move", "join"]], ["msg", "رسائل", ["msg", "msgdel"]], ["del", "حذف", ["del", "unsub", "stop", "dist_del"]]];
function rLog() {
  LGN = 60;
  $("view").innerHTML = '<div class="srch"><input type="text" id="lgq" value="' + esc(LGQ) + '" placeholder="ابحث: اسم، ماك، موزع..." oninput="LGQ=this.value;LGN=60;listLog()"></div>' +
    '<div class="chips" id="lgw"></div><div class="chips" id="lgk"></div><div id="lglist"><div class="card"><small class="hint">جارٍ التحميل...</small></div></div>';
  if (LG) listLog();
  api("/api/admin/log").then(function (l) { LG = Array.isArray(l) ? l : []; LGEND = LG.length < 400; if (T == TAB_LOG) listLog(); }).catch(function (e) {
    if (T == TAB_LOG) $("lglist").innerHTML = '<div class="card"><small class="hint">' + (e && e.message === "404" ? "هذه الصفحة تعمل بعد تحديث الخادم." : "تعذّر الاتصال بالخادم") + '</small></div>';
  });
}
function lgWho(x) { return x.who === "" ? "أنا" : x.who === "c" ? "الزبون" : (dsFind(x.who) ? dLabel(dsFind(x.who)) : x.wname || "موزع محذوف"); }
function lgText(x) {
  var n = x.n, d = x.mac ? find(x.mac) : null, who = d ? d.note || "" : x.note;
  if (x.kind == "ext" && everT(t0(x.until))) return "فعّل التطبيق تفعيلاً دائماً";
  if (x.kind == "cut" && n > 15000) return "ألغى التفعيل الدائم" + (x.until ? " · صار لـ " + fmt(x.until).split(" ")[0] : "");
  if (x.kind == "ext") return "مدّد التطبيق " + (n >= 360 ? "سنة" : n >= 28 && n % 30 < 4 ? Math.round(n / 30) + " شهر" : n + " يوم") + (x.until ? " · لـ " + fmt(x.until).split(" ")[0] : "");
  if (x.kind == "cut") return "قصّر التفعيل " + n + " يوم" + (x.until ? " · صار " + fmt(x.until).split(" ")[0] : "");
  if (x.kind == "sub") return "أضاف اشتراك " + x.text;
  if (x.kind == "unsub") return "حذف اشتراك " + x.text;
  if (x.kind == "move") return x.text ? "نقل الجهاز: " + x.text : "انتقل الجهاز لعندك";
  if (x.kind == "join") return x.text ? "انضم للموزع " + x.text : "انضم لعندك برمزك";
  if (x.kind == "msg") return n > 1 ? "بعت رسالة لـ " + n + " جهاز: «" + x.text + "»" : "بعت رسالة: «" + x.text + "»";
  if (x.kind == "msgdel") return "مسح الرسالة" + (n > 1 ? " من " + n + " جهاز" : "");
  if (x.kind == "points") return (n > 0 ? "أعطى " + n : "سحب " + -n) + " نقطة لـ " + x.text;
  if (x.kind == "dist_new" || x.kind == "dist_edit" || x.kind == "dist_del") return (LGKINDS[x.kind] || ["", "", ""])[2] + ": " + x.text;
  return (LGKINDS[x.kind] || ["", "", x.kind])[2];
}
function lgDay(ts) {
  var t = new Date(ts), a = new Date(); a.setHours(0, 0, 0, 0);
  var d = Math.floor((a - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / DAY);
  return d <= 0 ? "اليوم" : d == 1 ? "مبارح" : fmt(ts).split(" ")[0];
}
function lgTime(ts) { var t = new Date(ts); return ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2); }
function lgIn(x) {
  if (LGW == "me" && x.who !== "") return false;
  if (LGW.indexOf("d:") === 0 && x.who !== LGW.slice(2)) return false;
  if (LGW == "dist" && (x.who === "" || x.who === "c")) return false;
  if (LGK != "all") { var f = LGKF.filter(function (c) { return c[0] == LGK; })[0]; if (f && f[2].indexOf(x.kind) < 0) return false; }
  var q = LGQ.trim().toLowerCase();
  if (!q) return true;
  var d = x.mac ? find(x.mac) : null;
  return [x.mac, x.note, d ? d.note : "", lgWho(x), lgText(x)].join(" ").toLowerCase().indexOf(q) >= 0;
}
function listLog() {
  if (!LG || !$("lglist")) return;
  var chip = function (v, cur, t, f) { return '<button type="button" class="chip' + (cur == v ? " on" : "") + '" onclick="' + f + '=\'' + v + '\';LGN=60;listLog()">' + t + '</button>'; };
  var one = LGW.indexOf("d:") === 0 ? dsFind(LGW.slice(2)) : null;
  $("lgw").innerHTML = chip("all", LGW, "الكل", "LGW") + chip("me", LGW, "أنا", "LGW") + chip("dist", LGW, "الموزعين", "LGW") +
    (LGW.indexOf("d:") === 0 ? '<button type="button" class="chip on" onclick="LGW=\'all\';LGN=60;listLog()">' + esc(one ? dLabel(one) : "موزع") + ' ✕</button>' : "");
  $("lgk").innerHTML = LGKF.map(function (c) { return chip(c[0], LGK, c[1], "LGK"); }).join("");
  var l = LG.filter(lgIn), day = "", h = "";
  l.slice(0, LGN).forEach(function (x) {
    var dy = lgDay(x.ts), k = LGKINDS[x.kind] || ["•", "#eef1f8", x.kind], d = x.mac ? find(x.mac) : null, name = d ? d.note : x.note;
    if (dy != day) { day = dy; h += '<div class="lgday">' + esc(dy) + '</div>'; }
    var who = '<span class="lgwho' + (x.who === "" ? " me" : x.who === "c" ? " cu" : "") + '">' + esc(lgWho(x)) + '</span>';
    var sub = [name ? esc(name) : "", x.mac ? '<span class="mono">' + esc(x.mac) + '</span>' : "", lgTime(x.ts)].filter(Boolean).join(" · ");
    var row = '<i style="background:' + k[1] + '">' + k[0] + '</i><span><b>' + esc(lgText(x)) + '</b> ' + who + '<small>' + sub + '</small></span>';
    h += d ? '<button type="button" class="lgr" onclick="openOne(\'' + esc(x.mac) + '\')">' + row + '</button>' : '<div class="lgr">' + row + '</div>';
  });
  var more = l.length > LGN ? '<button class="btn" style="width:100%;margin-bottom:12px" onclick="LGN+=60;listLog()">عرض المزيد (' + (l.length - LGN) + ')</button>'
    : (!LGEND && LG.length ? '<button class="btn" style="width:100%;margin-bottom:12px" onclick="lgOlder(this)">أقدم...</button>' : "");
  $("lglist").innerHTML = l.length ? '<section class="list lgl">' + h + '</section>' + more
    : '<div class="card"><small class="hint">' + (LG.length ? "لا توجد نتائج" : "السجل فاضي. من الآن يُكتب هنا كل تغيير: مين عملو ووقتيش.") + '</small></div>';
}
function lgOlder(b) {
  if (!LG || !LG.length) return;
  b.disabled = true;
  api("/api/admin/log?before=" + LG[LG.length - 1].id).then(function (l) {
    l = Array.isArray(l) ? l : []; LGEND = l.length < 400; LG = LG.concat(l); LGN += 60; listLog();
  }).catch(function (e) { b.disabled = false; fail(e); });
}
// ---- v54 for the distributors (the owner: «والموزعين اعملها كمان نفس الشي»): «⋯» on every card, the quick subscription, their own log ----
function dvMenu(ev, m) {
  ev.stopPropagation();
  var d = dvFind(m);
  if (!d) return;
  rmClose();
  var k = "'" + m + "'", st = d._st;
  var it = function (i, t, f) { return '<button type="button" onclick="rmClose();' + f + '"><span>' + i + '</span>' + t + '</button>'; };
  var box = document.createElement("div");
  box.id = "rmenu"; box.className = "rmenu";
  box.innerHTML = '<div class="rmh"><b>' + esc(d.note || "بدون اسم") + '</b><small class="mono">' + esc(m) + '</small></div>' +
    (st != "stopped" ? '<button type="button" onclick="dvmExt(' + k + ')"><span>⏩</span>' + (st == "active" ? "تمديد" : "تفعيل") + '</button>' : "") +
    it("⚡", "اشتراك سريع", "qsOpen(" + k + ",'d')") + it("⧉", "نسخ الماك", "copyText(" + k + ")") +
    it("📋", d._open ? "إخفاء التفاصيل" : "التفاصيل", "dvOpen(" + k + ")") + it("🔑", "تصفير رمز الباقات", "dvPin(" + k + ")");
  document.body.appendChild(box);
  rmPlace(ev.currentTarget || ev.target);
  bk(function () { return !!$("rmenu"); }, rmClose);
}
// the lengths with their points, in the same menu (dvActivate asks before it pays)
function dvmExt(m) {
  var b = $("rmenu"), d = dvFind(m);
  if (!b || !d) return;
  var k = "'" + m + "'";
  if (!d._ref) d._ref = randRef();
  b.innerHTML = '<div class="rmh"><b>' + (d._st == "active" ? "تمديد بـ" : "تفعيل لمدة") + '</b><small>رصيدك ' + pts(DVM.points) + '</small></div>' +
    DVPLANS.map(function (p) {
      return '<button type="button"' + (p.points > DVM.points ? " disabled" : "") + ' onclick="rmClose();dvActivate(' + k + ',' + p.months + ')"><span>⏩</span>' + dvPlanLabel(p) + ' · ' + pts(p.points) + '</button>';
    }).join("") + '<button type="button" onclick="rmClose()"><span>✕</span>إلغاء</button>';
}
var DVA = null, DVAON = false, DVAN = 30;
function dvActBox() {
  var e = $("dvact");
  if (!e) return;
  e.innerHTML = '<div class="row" style="justify-content:space-between"><b>سجل النشاط</b><button class="btn sm" onclick="DVAON=!DVAON;DVAN=30;dvActBox();if(DVAON)dvActLoad()">' + (DVAON ? "إخفاء ⌃" : "عرض ⌄") + '</button></div>' +
    (DVAON ? '<div id="dvalist">' + (DVA ? dvActRows() : '<small class="hint">جارٍ التحميل...</small>') + '</div>' : "");
}
function dvActLoad() {
  api("/api/dist/log").then(function (l) { DVA = Array.isArray(l) ? l : []; dvActBox(); }).catch(function (e) {
    var x = $("dvalist"); if (x) x.innerHTML = '<small class="hint">' + (e && e.message === "404" ? "يعمل بعد تحديث الخادم." : "تعذّر الاتصال بالخادم") + '</small>';
  });
}
function dvActRows() {
  if (!DVA.length) return '<small class="hint">ما في شي بعد. من الآن يُكتب هنا كل تغيير على أجهزتك: مين عملو ووقتيش.</small>';
  var day = "", h = "", wl = { me: "أنت", admin: "الإدارة", c: "الزبون", other: "موزع آخر" };
  DVA.slice(0, DVAN).forEach(function (x) {
    var dy = lgDay(x.ts), k = LGKINDS[x.kind] || ["•", "#eef1f8", x.kind], d = x.mac ? dvFind(x.mac) : null, name = d ? d.note : x.note;
    if (dy != day) { day = dy; h += '<div class="lgday">' + esc(dy) + '</div>'; }
    h += '<div class="lgr"><i style="background:' + k[1] + '">' + k[0] + '</i><span><b>' + esc(lgText(x)) + '</b> <span class="lgwho' + (x.who == "me" ? " me" : x.who == "c" ? " cu" : "") + '">' + (wl[x.who] || "") + '</span><small>' +
      [name ? esc(name) : "", x.mac ? '<span class="mono">' + esc(x.mac) + '</span>' : "", lgTime(x.ts)].filter(Boolean).join(" · ") + '</small></span></div>';
  });
  return '<section class="lgl">' + h + '</section>' + (DVA.length > DVAN ? '<button class="btn" style="width:100%;margin-top:8px" onclick="DVAN+=30;dvActBox()">عرض المزيد (' + (DVA.length - DVAN) + ')</button>' : "");
}
// ---- v54: «⋯» beside every distributor on «الموزعون» (the owner: «يطلع الموزعين وزر جنبو يطلع اجهزتو وشحن رصيد وهيك») ----
function dsMenu(ev, id) {
  ev.stopPropagation();
  var x = dsFind(id);
  if (!x) return;
  rmClose();
  var k = "'" + id + "'";
  var it = function (i, t, f, c) { return '<button type="button"' + (c ? ' class="' + c + '"' : "") + ' onclick="rmClose();' + f + '"><span>' + i + '</span>' + t + '</button>'; };
  var box = document.createElement("div");
  box.id = "rmenu"; box.className = "rmenu";
  box.innerHTML = '<div class="rmh"><b>' + esc(dLabel(x)) + '</b><small>رصيده ' + pts(x.points) + ' · ' + x.devices + ' جهاز</small></div>' +
    it("📺", "أجهزته (" + x.devices + ")", "dsGo(" + k + ",'devs')") +
    it("⭐", "شحن / خصم رصيد", "dsGo(" + k + ",'pts')") +
    it("📜", "سجل النقاط", "dsLog(" + k + ")") +
    it("🕘", "سجل نشاطه", "LGW='d:" + id + "';LGK='all';LGQ='';go(TAB_LOG)") +
    it("💬", "واتساب الموزع", "dsTest(" + k + ")") +
    it("🔗", "نسخ رابطه (" + esc(x.code) + ")", "copyText(distUrl(dsFind(" + k + ")))") +
    it("✏️", "تعديل بياناته", "dsGo(" + k + ",'edit')") +
    it(x.active ? "⏸" : "▶", x.active ? "تعطيل الموزع" : "تفعيل الموزع", "dsOnOff(" + k + ")") +
    it("🗑", "حذف الموزع", "dsDel(" + k + ")", "x");
  document.body.appendChild(box);
  rmPlace(ev.currentTarget || ev.target);
  bk(function () { return !!$("rmenu"); }, rmClose);
}
// opens his card at the part that was asked for, and brings it into sight
function dsGo(id, what) {
  if (what == "pts") { if (!DSP[id]) DSP[id] = { amount: "", note: "" }; }
  else if (!DSO[id]) { DSO[id] = true; DSN[id] = 10; dsLoadLog(id); bk(function () { return DSO[id]; }, function () { DSO[id] = false; dsDraw(); }); }
  if (what == "edit") DSE[id] = true;
  dsDraw();
  var e = $("ds-" + id);
  if (e && e.scrollIntoView) { try { e.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (er) { e.scrollIntoView(); } }
  if (what == "pts") { var a = $("dsa-" + id); if (a) setTimeout(function () { a.focus(); }, 300); }
}
function dsOnOff(id) {
  var x = dsFind(id);
  if (!x || DSBUSY) return;
  if (!confirm((x.active ? "تعطيل" : "تفعيل") + " الموزع " + x.name + " ؟" + (x.active ? "\nما بيقدر يدخل على لوحته ولا يفعّل أجهزة، وأجهزته بتضل شغالة." : ""))) return;
  DSBUSY = true;
  api("/api/admin/distributors", "PUT", dsBody(x, { active: !x.active })).then(function () {
    DSBUSY = false;
    return dsReload(true).then(function () { say(x.active ? "تم تعطيل الموزع" : "تم تفعيل الموزع"); });
  }).catch(function (e) { DSBUSY = false; fail(e); });
}

// ---- v56 (the owner 2026-12-22): a deleted device that comes back is told; the search finds a MAC in every part ----
// RET: the devices that were here before (deleted, or a trial before they registered again), from /api/admin/returned
var RET = {}, RETAT = 0;
function retLoad() {
  if (ROLE == "dist" || Date.now() - RETAT < 60000) return;
  RETAT = Date.now();
  api("/api/admin/returned").then(function (l) {
    var m = {};
    (l || []).forEach(function (x) { m[x.mac] = x; });
    var was = JSON.stringify(RET);
    RET = m;
    if (JSON.stringify(RET) !== was && !typing()) viewRedraw();
  }).catch(function () { RETAT = 0; });
}
function retLine(mac) {
  var x = RET[mac];
  if (!x) return "";
  var del = x.dels[0], tr = x.trials[0], p = [];
  if (del && del.note) p.push("باسم " + esc(del.note));
  p.push(tr ? "أخد تجربة" + (tr.sname ? " (" + esc(tr.sname) + ")" : "") : "ما أخد تجربة");
  return '<span class="ret">🔁 كان عندك قبل · ' + p.join(" · ") + '</span>';
}
function retBlock(mac) {
  var x = RET[mac];
  if (!x) return "";
  var h = '<h2>🔁 كان عندك قبل</h2><section class="kv retk">';
  x.dels.forEach(function (d) {
    h += '<p><small>انحذف ' + esc(fmt(d.ts)) + '</small><b>' + esc(d.note || "بدون اسم") + '</b></p>' + (d.text ? '<p><small>وقتها</small><b>' + esc(d.text) + '</b></p>' : "");
  });
  if (!x.dels.length) h += '<p><small>انحذف</small><b>قبل سجل النشاط (ما منعرف الاسم)</b></p>';
  if (x.trials.length) x.trials.forEach(function (t) {
    h += '<p><small>تجربة ' + esc(fmt(t.created)) + '</small><b>' + esc(t.sname || "طلب تجربة") + ' · ' + esc(t.status == "done" ? "انعطت" : t.status == "refused" ? "مرفوضة" : t.status == "new" ? "ما انردّ عليها" : t.status) + '</b></p>';
  });
  else h += '<p><small>تجربة</small><b>ما أخد تجربة قبل</b></p>';
  return h + '</section>';
}
// the search boxes: what looks like a MAC is written in capitals with a colon after every two signs (digits alone stay as
// they are: they can be a phone number; the search finds a MAC without colons too)
var SQIDS = { dq: 1, mvq: 1, lgq: 1, dvq: 1, meq: 1 };
document.addEventListener("input", function (e) {
  var el = e.target;
  if (!el || !SQIDS[el.id]) return;
  var v = el.value, f = macTyped(v);
  if (f !== v) el.value = f;
}, true);
function macTyped(v) {
  if (!/^[0-9a-fA-F:\-\s]+$/.test(v) || !(/[a-fA-F]/.test(v) || /[:\-]/.test(v))) return v;
  var h = v.replace(/[^0-9a-fA-F]/g, "").toUpperCase().slice(0, 12);
  return h ? h.match(/.{1,2}/g).join(":") : v.toUpperCase();
}
// where a MAC (or a name) is, in every part of the panel (asked of the server a moment after the typing stops)
var WQ = "", WT = 0, WRES = null;
function whereAsk(q) {
  var box = $("dwhere");
  if (!box) return;
  var hex = q.replace(/[^0-9a-fA-F]/g, ""), isMac = /^[0-9a-fA-F:\-\s]+$/.test(q) && hex.length >= 4;
  if (ROLE == "dist" || !(isMac || q.replace(/\s/g, "").length >= 3)) { WQ = ""; WRES = null; box.innerHTML = ""; return; }
  if (q === WQ && WRES) { box.innerHTML = whereBox(WRES); return; }
  WQ = q;
  clearTimeout(WT);
  WT = setTimeout(function () {
    api("/api/admin/find?q=" + encodeURIComponent(q)).then(function (j) {
      if (WQ !== q) return;
      WRES = j;
      var b = $("dwhere");
      if (b) b.innerHTML = whereBox(j);
    }).catch(function () {});
  }, 450);
}
function whereBox(j) {
  var L = [], g = function (ic, t, f) { L.push('<button type="button" class="wh" onclick="' + f + '"><i>' + ic + '</i><span>' + t + '</span></button>'); };
  var qv = "'" + esc(String(j.q || "").replace(/'/g, "")) + "'";
  (j.devices || []).forEach(function (d) {
    var cur = find(d.mac), page = !cur ? "باللوحة" : cur.dist ? "عند الموزع " + esc(distName(cur.dist) || "") : isNew(cur) ? "بالأجهزة الجديدة" : cur._st == "expired" ? "بالأجهزة المنتهية" : "بزبائني";
    g("📱", '<b class="mono">' + esc(d.mac) + '</b> ' + esc(d.note || "") + ' · ' + page + (RET[d.mac] ? " · 🔁 كان عندك قبل" : ""), "openOne('" + d.mac + "')");
  });
  (j.trials || []).forEach(function (t) { g("🎬", "طلب تجربة من التطبيق · " + esc(t.sname || "") + " · " + esc(fmt(t.created)) + ' <span class="mono">' + esc(t.mac) + '</span>', "go(TAB_TRY)"); });
  (j.web || []).forEach(function (t) { g("🌐", "طلب من الموقع · " + esc(t.need || "") + (t.app ? " · " + esc(t.app) : "") + " · " + esc(fmt(t.ts)) + ' <span class="mono">' + esc(t.mac || "") + '</span>', "RQS='web';go(TAB_TRY)"); });
  (j.faults || []).forEach(function (t) { g("⚠️", "أعطال: " + t.n + " · آخرها " + esc(fmt(t.last)) + ' <span class="mono">' + esc(t.mac) + '</span>', "go(TAB_FLT)"); });
  (j.fb || []).forEach(function (t) { g("⭐", "تقييم " + t.stars + " نجوم · " + esc(fmt(t.created)), "go(TAB_FB)"); });
  (j.moves || []).forEach(function (t) { g("⇄", "انتقل من " + esc(t.sname || "؟") + " لـ " + esc(t.dname || "؟") + " · " + esc(fmt(t.ts)) + (t.note ? " · " + esc(t.note) : ""), "MVQ=" + qv + ";go(TAB_MOV)"); });
  var dels = (j.log || []).filter(function (t) { return t.kind == "del"; });
  dels.forEach(function (t) { g("🗑", "انحذف " + esc(fmt(t.ts)) + (t.note ? " · باسم " + esc(t.note) : "") + (t.text ? " · " + esc(t.text) : "") + ' <span class="mono">' + esc(t.mac) + '</span>', "LGQ=" + qv + ";go(TAB_LOG)"); });
  var other = (j.log || []).length - dels.length;
  if (other > 0) g("🕘", "بسجل النشاط: " + other + " عملية", "LGQ=" + qv + ";go(TAB_LOG)");
  if (!L.length) return j.mac ? '<div class="card whc"><b>وين موجود؟</b><small>ما في أثر لهالماك بأي مكان باللوحة.</small></div>' : "";
  return '<div class="card whc"><b>وين موجود؟</b>' + L.join("") + '</div>';
}

// ---- v57 (Worker v65): a forced update for this device only -------------------------------------------------------------
function fupLine(d) {
  var k = "'" + d.mac + "'", v = appVer(d), want = (C && C.version) || "", on = !!(d.sub && d.sub.fup), bz = d._busy ? " disabled" : "";
  if (!d.last_seen) return "";
  if (on) return '<p><small>تحديث إجباري</small><b>⏳ بانتظار ما يحدّث</b><button type="button" class="lnk" onclick="fupSet(' + k + ',false)"' + bz + '>إلغاء</button></p>';
  if (v && want && verCmp(v, want) >= 0) return '<p><small>تحديث إجباري</small><b>✓ عندو آخر نسخة</b></p>';
  if (!v || verCmp(v, "2.0.8") < 0) return '<p><small>تحديث إجباري</small><b class="hint">نسختو قديمة كتير، ابعتلو يحدّث من get.halepsat.org</b></p>';
  if (!want || want == "1.0.0") return '<p><small>تحديث إجباري</small><b class="hint">عرض التحديث مسكّر (نسخة التحديث فاضية)</b></p>';
  return '<p><small>تحديث إجباري</small><button type="button" class="btn" onclick="fupSet(' + k + ',true)"' + bz + '>🔄 تحديث إجباري لهالجهاز</button></p>';
}
function fupSet(m, on) {
  var d = find(m);
  if (!d || d._busy) return;
  if (on && !confirm("بيطلع عند هالزبون بس شباك التحديث لنسخة " + ((C && C.version) || "") + " بلا «لاحقاً»، بأول فحص (خلال دقيقة تقريباً).\nموافق؟")) return;
  d._busy = true; rOne();
  api("/api/admin/fup", "PUT", { mac: m, on: on }).then(function () {
    d.sub = d.sub || {}; if (on) d.sub.fup = true; else delete d.sub.fup;
    d._busy = false; d._kept = Date.now(); rOne(); say(on ? "تم، بيطلعلو التحديث الإجباري بأول فحص" : "انلغى التحديث الإجباري لهالجهاز");
  }).catch(function (e) { d._busy = false; rOne(); fail(e); });
}
