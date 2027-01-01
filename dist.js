// HALEB-TV panel: the distributors.
//   the seller's tab "الموزعون"  (dsXxx): create a distributor, give or take points, see the log, change or delete him
//   the page of a distributor    (dvXxx): his points, his devices, add a device, activate or renew it against points,
//                                         his customers' M3U subscriptions
// It uses the helpers of panel.js ($, esc, say, api, fmt, ago, stOf, ...), which is loaded after it: nothing here runs
// before the page has loaded.

// ---- what the Worker says, in words ------------------------------------------------------------------------
var ERR = {
  "unauthorized": function () { return ROLE == "dist" ? "اسم المستخدم أو كلمة المرور غير صحيحة" : "كلمة المرور غير صحيحة"; },
  "disabled": function () { return "حسابك معطّل، تواصل مع الإدارة"; },
  "points": function (e) { var d = e.data || {}; return "رصيدك لا يكفي: لديك " + pts(d.points) + " ونحتاج " + pts(d.need); },
  "not enough": function (e) { return "رصيد الموزع لا يكفي للخصم (عنده " + ((e.data || {}).points) + ")"; },
  "stopped": function () { return "الجهاز موقوف من الإدارة، تواصل معها"; },
  "not found": function () { return ROLE == "dist" ? "هذا الجهاز ليس في قائمتك" : "غير موجود"; },
  "changed": function () { return "تغيّرت الحالة، حدّث الصفحة وأعد المحاولة"; },
  "ref used": function () { return "تغيّرت الحالة، حدّث الصفحة وأعد المحاولة"; },
  "key": function () { return "المفتاح لا يطابق مفتاح الجهاز الظاهر على شاشة الزبون"; },
  "other": function () { return "هذا الجهاز مسجّل عند موزع آخر"; },
  "admin": function () { return "هذا الجهاز مسجّل عند الإدارة، تواصل معها"; },
  "bad mac": function () { return "الماك غير صحيح: 12 خانة من 0-9 و A-F"; },
  "bad plan": function () { return "مدة غير صحيحة"; },
  "bad name": function () { return "اكتب اسم الموزع"; },
  "bad phone": function () { return "رقم واتساب غير صحيح: اكتبه بالصيغة الدولية بدون + ولا صفر، مثل 905551234567"; },
  "bad code": function () { return "رمز الموزع يجب أن يكون 3 أرقام (من 100 إلى 999)"; },
  "code taken": function () { return "هذا الرمز مستخدم عند موزع آخر"; },
  "bad password": function () { return "كلمة المرور يجب أن تكون من 4 إلى 64 حرفاً إنجليزياً أو رقماً أو رمزاً، بدون مسافات ولا حروف عربية"; },
  "bad username": function () { return "اسم المستخدم من 3 إلى 32 حرفاً إنجليزياً أو رقماً أو . _ -"; },
  "username taken": function () { return "اسم المستخدم هذا مستخدم عند موزع آخر"; },
  "need username": function () { return "اكتب اسم مستخدم للموزع مع كلمة المرور"; },
  "bad points": function () { return "عدد النقاط غير صحيح"; },
  "bad dist": function () { return "الموزع غير موجود"; }
};

// a number of points in words (3 to 10 take the plural)
function pts(n) {
  var a = Math.abs(Number(n) || 0);
  return a + " " + (a >= 3 && a <= 10 ? "نقاط" : "نقطة");
}
function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function randRef() {
  var a = "", i;
  try {
    var b = new Uint8Array(12);
    crypto.getRandomValues(b);
    for (i = 0; i < b.length; i++) a += (b[i] % 36).toString(36);
  } catch (e) {
    for (i = 0; i < 12; i++) a += Math.floor(Math.random() * 36).toString(36);
  }
  return "t" + a;
}
function copyText(t) {
  function old() {
    var x = document.createElement("textarea");
    x.value = t; x.style.position = "fixed"; x.style.opacity = "0";
    document.body.appendChild(x); x.select();
    try { document.execCommand("copy"); say("تم النسخ"); } catch (e) { say("تعذّر النسخ، انسخه بيدك"); }
    document.body.removeChild(x);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { say("تم النسخ"); }, old);
  else old();
}
// the address that a distributor is given: always the panel's own, whatever address this page was opened from
var HOMEURL = "https://panel.halepsat.org";
var GETURL = "https://get.halepsat.org";
function panelUrl() { return HOMEURL; }
// the link of a distributor (Worker v51): the app that is downloaded from it knows its distributor by itself
function distUrl(x) { return GETURL + "/" + x.code; }
function dLabel(x) { return x.name + (x.code ? " (" + x.code + ")" : ""); }
function dlinkBox(x, hint) {
  if (!x.code) return "";
  var u = distUrl(x);
  return '<div class="meta dlink">' + hint + '<br><b class="mono" dir="ltr" style="unicode-bidi:isolate;font-size:15px">' + esc(u.replace(/^https?:\/\//, "")) + '</b> <button class="btn sm" onclick="copyText(\'' + esc(u) + '\')">نسخ الرابط</button></div>';
}
function waUrl(phone, text) { return "https://wa.me/" + phone + (text ? "?text=" + encodeURIComponent(text) : ""); }

// the log of the points, one line each (the seller sees it for all, a distributor for himself)
function lgRows(list, withName) {
  if (!list.length) return '<div class="meta">لا توجد حركات بعد</div>';
  return list.map(function (l) {
    var what = l.kind == "add" ? "شحن رصيد" : (l.kind == "sub" ? "خصم" : "تفعيل " + (l.months == 12 ? "سنة" : l.months + " أشهر"));
    var sub = [];
    if (withName && l.name) sub.push(esc(l.name));
    if (l.mac) sub.push('<span class="mono">' + esc(l.mac) + '</span>');
    if (l.note) sub.push(esc(l.note));
    return '<div class="lgrow"><div><b>' + what + '</b><small>' + sub.join(" · ") + '</small><small>' + fmt(l.ts) + '</small></div>' +
      '<div class="lgn"><span class="' + (l.delta > 0 ? "plus" : "minus") + '">' + (l.delta > 0 ? "+" : "") + l.delta + '</span><small>الرصيد ' + l.balance + '</small></div></div>';
  }).join("");
}
function modal(html) {
  closeModal();
  var m = document.createElement("div");
  m.className = "modal"; m.id = "modal";
  m.innerHTML = '<div class="card">' + html + '</div>';
  m.addEventListener("click", function (e) { if (e.target === m) closeModal(); });
  document.body.appendChild(m);
  bk(function () { return $("modal") === m; }, closeModal);
}
function closeModal() {
  var m = $("modal");
  if (m) m.parentNode.removeChild(m);
  // v54: the quick subscription window closed without saving: its form goes with it
  if (typeof QSUB != "undefined" && QSUB && !(m && m.getAttribute("data-keep"))) { var q = QSUB; QSUB = ""; if (SUBF[q] && !(subDev(QSW, q) || {})._busy) delete SUBF[q]; }
}

// =====================================================================================================
// the seller's tab
// =====================================================================================================
// DSE: the form of a distributor that is open; DSLG: the log of the points that was read for him; DSN: how many of his devices show
var DSL = [], DSO = {}, DSP = {}, DSE = {}, DSLG = {}, DSN = {}, DSNEW = false, DSBUSY = false, DSOK = false;

function dsFind(id) {
  for (var i = 0; i < DSL.length; i++) if (DSL[i].id === id) return DSL[i];
  return null;
}
function distName(id) {
  var x = dsFind(id);
  return x ? dLabel(x) : "";
}
// the list from the server joins the list in the page; a distributor with typing that is not saved yet keeps it
function dsMerge(list) {
  var old = {}, i, out = [];
  for (i = 0; i < DSL.length; i++) old[DSL[i].id] = DSL[i];
  for (i = 0; i < list.length; i++) {
    var n = list[i], o = old[n.id];
    if (o && o._dirty) {
      o.points = n.points; o.devices = n.devices; o.live = n.live; o.last_login = n.last_login;
      out.push(o);
    } else out.push(n);
  }
  DSL = out;
}
function dsReload(quiet) {
  var b = $("dsref");
  if (b) b.disabled = true;
  return api("/api/admin/distributors").then(function (l) {
    dsMerge(l);
    DSOK = true;
    if (T == 3) dsDraw();
    if (b) b.disabled = false;
    if (!quiet) say("تم التحديث");
  }).catch(function (e) {
    if (b) b.disabled = false;
    if (!quiet) fail(e);
  });
}

function rDist() {
  $("view").innerHTML = '<div class="row" style="margin-bottom:10px"><button class="btn pri" style="flex:1" onclick="dsNewForm()">+ موزع جديد</button>' +
    '<button class="btn" onclick="dsLog(\'\')">سجل النقاط</button><button class="btn" onclick="go(TAB_MOV)">⇄ المنقولة</button><button class="btn sm" id="dsref" onclick="dsReload()" title="تحديث">↻</button></div>' +
    '<div id="dsnew"></div><div id="dssum"></div><div id="dsl"></div>';
  dsDraw();
  dsReload(true);
  // the devices that every distributor has are drawn from the list of devices: bring it up to date too
  reloadD(true);
}
function dsDraw() {
  if (!$("dsl")) return;
  var tot = 0, h = "";
  DSL.forEach(function (x) { tot += x.points; });
  $("dsnew").innerHTML = DSNEW ? dsNewHtml() : "";
  $("dssum").innerHTML = DSL.length ? '<div class="selrow"><span>' + DSL.length + ' موزع</span><span>مجموع النقاط عندهم: <b>' + money(tot) + '</b></span></div>' : "";
  DSL.forEach(function (x) { h += dsCard(x); });
  // the list could not be read (a Worker without the distributors, or one whose database has not been migrated yet)
  $("dsl").innerHTML = meCard() + (h ? '<section class="list dsl">' + h + '</section>' : "") + (h ? "" : '<div class="card">' + (DSOK ? "لا يوجد موزعون بعد. اضغط «+ موزع جديد»." : "تعذّر تحميل الموزعين. اضغط ↻ للمحاولة، فإن استمر فالخادم لم يُحدَّث لهذه الميزة بعد.") + '</div>');
}
// «أجهزتي»: the first card of the list is the seller himself, like a distributor: his devices are the ones that no distributor owns and that he
// activated for more than two months (isMine, in panel.js; they are all in D), the newest first, drawn like the devices of a distributor (the card
// with its buttons, its details). He has no points and no log, so the card has no buttons. The other devices are on the other pages.
var ME = "me", MEQ = "", MEF = "all", MES = "online";
// the owner, 2026-12-13 (later): the device connected now first, then the one seen last; chips: الكل / متصل الآن / باسم واشتراك
var MECH = [["all", "الكل"], ["online", "متصل الآن"], ["named", "باسم واشتراك"]];
// the owner, 2026-12-13: the devices that have a saved name and a subscription come first (then the others, the newest first in each
// group), and a search box looks in the name, the subscription (its server, its user, the package the app plays) and the MAC
function meRank(d) { return d.note && (d.playlists.length || (d.sub && d.sub.pk)) ? 0 : 1; }
function meKeep(d, f) { return f == "online" ? isOnline(d) : (f == "named" ? meRank(d) == 0 : true); }
function meList() {
  var toks = qTokens(MEQ);
  return D.filter(function (d) { return isMine(d) && devMatch(d, toks, false) && meKeep(d, MEF); }).sort(function (a, b) {
    return CMP[MES](a, b) || t0(b.created) - t0(a.created);
  });
}
function meChips() {
  var all = D.filter(isMine);
  return MECH.map(function (c) {
    var n = all.filter(function (d) { return meKeep(d, c[0]); }).length;
    return '<button class="chip' + (MEF == c[0] ? " on" : "") + '" onclick="MEF=\'' + c[0] + '\';DSN[ME]=10;meFind()">' + c[1] + ' <b>' + n + '</b></button>';
  }).join("");
}
function meRows() {
  var list = meList(), n = Math.min(list.length, DSN[ME] || 10), h = "", i;
  for (i = 0; i < n; i++) h += typeof rowD == "function" ? rowD(list[i]) : cardD(list[i]);
  if (h && typeof rowD == "function") h = '<section class="list">' + h + '</section>';
  return (list.length ? '<div class="selrow"><span></span>' + selGroupBtn('me', list.length) + '</div>' : "") + (h || '<div class="meta">' + (MEQ.trim() || MEF != "all" ? "لا يوجد جهاز هنا." : "لا توجد أجهزة فعّلتها لأكثر من شهرين بعد.") + '</div>') +
    (list.length > n ? '<button class="btn more" onclick="DSN[\'' + ME + '\']=' + (n + 20) + ';meFind()">عرض المزيد (' + (list.length - n) + ')</button>' : "");
}
// typing redraws only the list, so the box keeps the cursor
function meFind() { var e = $("melist"), c = $("mechips"); if (e) e.innerHTML = meRows(); if (c) c.innerHTML = meChips(); }
function meCard() {
  var open = DSO[ME], list = D.filter(isMine), live = 0, h = "";
  list.forEach(function (v) { if (v._st == "active") live++; });
  if (open) {
    h = '<div class="dsdevs"><b>أجهزتي (' + list.length + ')</b>' +
      '<div class="bar" style="margin:8px 0"><input type="text" id="meq" placeholder="ابحث: اسم الزبون، نوع الاشتراك، الماك..." value="' + esc(MEQ) +
      '" oninput="MEQ=this.value;DSN[ME]=10;meFind()" style="width:100%"></div>' +
      sortSel("mes", MES, "MES=this.value;DSN[ME]=10;meFind()") +
      '<div class="chips" id="mechips">' + meChips() + '</div>' +
      '<div id="melist">' + meRows() + '</div></div>';
  }
  return '<div class="card dst me" id="ds-' + ME + '"><div class="head">' +
    '<div class="logo">' + ic("mine") + '</div>' +
    '<div class="tap" role="button" tabindex="0" aria-expanded="' + (open ? "true" : "false") + '" onclick="dsOpen(\'' + ME + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();dsOpen(\'' + ME + '\')}">' +
    '<div class="names"><b>أجهزتي</b><small>ما فعّلته أنت لأكثر من شهرين · غير التابعة لموزع</small></div><i class="chev" aria-hidden="true">' + (open ? "⌃" : "⌄") + '</i></div></div>' +
    '<div class="meta">' + list.length + ' جهاز (فعّال ' + live + ')</div>' + h + '</div>';
}
// how many of the devices of a distributor have a subscription (the devices of the seller's page are in D)
function dsWithSubs(id) {
  var n = 0;
  D.forEach(function (d) { if (d.dist === id && d.playlists.length) n++; });
  return n;
}
function dsCard(x) {
  var k = "'" + x.id + "'";
  var open = DSO[x.id], pf = DSP[x.id];
  // v54 (the owner: «نفس البطاقات تبع الأجهزة»): one line like a customer: a touch opens his part, «⋯» has the commands
  return '<div class="dsr' + (open || pf ? " on" : "") + '" id="ds-' + x.id + '"><div class="cu">' +
    '<button type="button" class="cub" aria-expanded="' + (open ? "true" : "false") + '" onclick="dsOpen(' + k + ')"><i class="av' + (x.active ? "" : " off") + '">' + esc(Array.from(x.name || "?")[0]) + '</i>' +
    '<span class="cun"><b>' + esc(dLabel(x)) + '</b><small>' + x.devices + ' جهاز · فعّال ' + x.live + (x.active ? "" : ' · <em>معطّل</em>') + (x.last_login ? " · دخل " + esc(ago(x.last_login)) : "") + '</small></span>' +
    '<span class="ep ' + (x.points > 0 ? "g" : "r") + '">' + money(x.points) + ' ' + (x.points >= 3 && x.points <= 10 ? "نقاط" : "نقطة") + '</span></button>' +
    (typeof dsMenu == "function" ? '<button type="button" class="cum" title="أوامر" onclick="dsMenu(event,' + k + ')">⋯</button>' : "") + '</div>' +
    (pf || open ? '<div class="dsx">' + (pf ? dsPtsForm(x) : "") + (open ? dsDetails(x) : "") + '</div>' : "") + '</div>';
}

// ---- a new distributor ----
function dsNewHtml() {
  return '<div class="card"><label>اسم الموزع</label><input type="text" id="dsn" autocomplete="off">' +
    '<label>رقم واتساب الموزع (دولي بدون + ولا صفر، مثل 905551234567)</label><input class="mono" type="text" id="dsp" inputmode="numeric" autocomplete="off">' +
    '<label>رمز الموزع: 3 أرقام (اتركه فارغاً فيُختار لوحده)</label><input class="mono" type="text" id="dsc" inputmode="numeric" maxlength="3" autocomplete="off">' +
    '<label>اسم المستخدم للدخول (3 إلى 32 حرفاً إنجليزياً أو رقماً أو . _ -)</label><input class="mono" type="text" id="dsu" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<label>كلمة المرور (' + PWHINT + ')</label><input class="mono" type="text" id="dspw" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<div class="row" style="margin-top:10px"><button class="btn pri" onclick="dsCreate()">إنشاء</button><button class="btn" onclick="dsNewForm()">إلغاء</button></div></div>';
}
function dsNewForm() {
  DSNEW = !DSNEW;
  dsDraw();
  if (DSNEW && $("dsn")) $("dsn").focus();
  if (DSNEW) bk(function () { return DSNEW; }, function () { DSNEW = false; dsDraw(); });
}
function dsCreate() {
  var name = $("dsn").value.trim(), phone = $("dsp").value.trim(), code = phoneOf($("dsc").value);
  var pw = dsPass($("dspw").value), un = dsUser($("dsu").value);
  if (!name) { say("اكتب اسم الموزع"); return; }
  if (un === null) { say(ERR["bad username"]()); return; }
  if (pw === null) { say(ERR["bad password"]()); return; }
  if (!un || !pw) { say("اكتب اسم المستخدم وكلمة المرور للموزع"); return; }
  if (!phone) { say("اكتب رقم واتساب الموزع"); return; }
  if (code && !/^[1-9]\d{2}$/.test(code)) { say(ERR["bad code"]()); return; }
  if (DSBUSY) return;
  DSBUSY = true;
  api("/api/admin/distributors", "PUT", { name: name, phone: phone, code: code, active: true, username: un, password: pw }).then(function (r) {
    DSBUSY = false; DSNEW = false;
    // the key exists nowhere but in this answer: it is shown first, before anything else (the list) can fail
    dsCred({ name: name, phone: phoneOf(phone), username: r.username }, r.secret, r.code, true);
    dsReload(true);
  }).catch(function (e) { DSBUSY = false; fail(e); });
}
// a password the seller chose: Arabic digits are read as digits; 4 to 64 Latin letters, digits or symbols, no spaces
// (the Worker checks the same). "" when nothing was typed, null when what was typed cannot be used.
function dsPass(v) {
  var t = String(v || "").replace(/[٠-٩۰-۹]/g, function (c) {
    var n = c.charCodeAt(0);
    return String(n >= 0x06f0 ? n - 0x06f0 : n - 0x0660);
  }).trim();
  if (!t) return "";
  return /^[\x21-\x7e]{4,64}$/.test(t) ? t : null;
}
// the user name of a distributor: "" when empty, null when it cannot be used
function dsUser(v) {
  var t = String(v || "").replace(/[٠-٩۰-۹]/g, function (c) {
    var n = c.charCodeAt(0);
    return String(n >= 0x06f0 ? n - 0x06f0 : n - 0x0660);
  }).trim().toLowerCase();
  if (!t) return "";
  return /^[a-z0-9._-]{3,32}$/.test(t) ? t : null;
}
var PWHINT = "4 إلى 64 حرفاً إنجليزياً أو رقماً أو رمزاً، بدون مسافات. الأحرف الكبيرة والصغيرة مختلفة";

// a number the way wa.me wants it, for the link that is made in the page (the Worker keeps its own clean copy)
function phoneOf(p) {
  var t = String(p || "").replace(/[٠-٩۰-۹]/g, function (c) {
    var n = c.charCodeAt(0);
    return String(n >= 0x06f0 ? n - 0x06f0 : n - 0x0660);
  }).replace(/\D/g, "");
  return t.indexOf("00") === 0 ? t.slice(2) : t;
}

// the secret of a distributor is shown once: here, to copy or to send to him on WhatsApp
function dsCred(x, secret, code, isNew) {
  var name = x ? x.name : "", phone = x ? x.phone : "";
  var msg = "مرحباً " + name + "،\nهذه بيانات دخولك إلى لوحة حلب سات:\nالرابط: " + panelUrl() + (x && x.username ? "\nاسم المستخدم: " + x.username : "") + "\nكلمة المرور: " + secret +
    (code ? "\nرمزك: " + code + "\nرابط التطبيق لزبائنك: " + GETURL + "/" + code : "") +
    "\nاحتفظ بكلمة المرور ولا تشاركها مع أحد.";
  window.DSMSG = msg;
  modal('<h3 style="margin:0 0 6px">' + (isNew ? "تم إنشاء الموزع" : "بيانات دخول جديدة") + ': ' + esc(name) + '</h3>' +
    '<div class="meta">كلمة المرور تظهر هذه المرة فقط. انسخها أو أرسلها للموزع الآن.</div>' +
    (x && x.username ? '<div class="meta">اسم المستخدم: <b class="mono">' + esc(x.username) + '</b></div>' : '') +
    '<div class="secret" id="dssecret">' + esc(secret) + '</div>' +
    '<div class="row" style="margin-top:12px"><button class="btn pri" onclick="copyText(window.DSMSG)">نسخ الرسالة</button>' +
    '<a class="btn go" id="dswa" target="_blank" rel="noopener" href="' + esc(waUrl(phone, msg)) + '" style="text-decoration:none">إرسال عبر واتساب</a>' +
    '<button class="btn" onclick="closeModal()">تم</button></div>');
}

// ---- points ----
function dsPts(id) {
  if (DSP[id]) delete DSP[id]; else DSP[id] = { amount: "", note: "" };
  dsDraw();
}
function dsPtsForm(x) {
  var f = DSP[x.id], k = "'" + x.id + "'";
  var q = [5, 10, 20, 50, 100].map(function (n) { return '<button class="btn" onclick="dsQuick(' + k + ',' + n + ')">+' + n + '</button>'; }).join("");
  return '<div class="pick"><span>شحن رصيد الموزع (اكتب رقماً بالسالب للخصم)</span>' + q +
    '<input type="number" id="dsa-' + x.id + '" placeholder="عدد النقاط" value="' + esc(f.amount) + '" oninput="DSP[\'' + x.id + '\'].amount=this.value" style="flex-basis:100%">' +
    '<input type="text" id="dsb-' + x.id + '" placeholder="ملاحظة (مثال: دفعة 40$)" value="' + esc(f.note) + '" oninput="DSP[\'' + x.id + '\'].note=this.value" style="flex-basis:100%">' +
    '<button class="btn pri" style="flex-basis:100%" onclick="dsApply(' + k + ')"' + (DSBUSY ? " disabled" : "") + '>تنفيذ</button></div>';
}
function dsQuick(id, n) {
  if (!DSP[id]) return;
  DSP[id].amount = String(n);
  var e = $("dsa-" + id);
  if (e) e.value = String(n);
}
function dsApply(id) {
  var x = dsFind(id), f = DSP[id];
  if (!x || !f || DSBUSY) return;
  var n = Number(String(f.amount).trim());
  if (!n || n != Math.floor(n) || String(f.amount).trim() === "") { say("اكتب عدد نقاط صحيحاً (رقم لا يساوي صفراً)"); return; }
  var sure = n > 0 ? "إضافة " + pts(n) : "خصم " + pts(-n);
  if (!confirm(sure + " للموزع " + x.name + " ؟\nرصيده الآن " + pts(x.points) + " وبعدها " + (x.points + n) + ".")) return;
  DSBUSY = true;
  api("/api/admin/points", "PUT", { id: id, delta: n, note: (f.note || "").trim() }).then(function (r) {
    DSBUSY = false;
    x.points = r.points;
    delete DSP[id];
    dsDraw();
    say((n > 0 ? "تمت إضافة " + pts(n) : "تم خصم " + pts(-n)) + " · الرصيد الآن " + r.points);
  }).catch(function (e) { DSBUSY = false; dsDraw(); fail(e); });
}
function dsLog(id) {
  api("/api/admin/points" + (id ? "?id=" + encodeURIComponent(id) : "")).then(function (l) {
    var x = id ? dsFind(id) : null;
    modal('<h3 style="margin:0 0 6px">سجل النقاط' + (x ? ": " + esc(x.name) : "") + '</h3>' + lgRows(l, !id) +
      '<div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إغلاق</button></div>');
  }).catch(fail);
}

// ---- the details of a distributor ----
function dsOpen(id) {
  DSO[id] = !DSO[id];
  if (DSO[id]) { DSN[id] = 10; if (id != ME) dsLoadLog(id); }
  dsDraw();
  if (DSO[id]) bk(function () { return DSO[id]; }, function () { DSO[id] = false; dsDraw(); });
}
// the form with his data (the name, the number, the keys) is behind a button: it is not what the seller looks for
function dsEdit(id) {
  DSE[id] = !DSE[id];
  dsDraw();
  if (DSE[id]) bk(function () { return DSE[id]; }, function () { DSE[id] = false; dsDraw(); });
}
// the log of his points says which devices he activated, for how long and when (the newest entry is the first)
function dsLoadLog(id) {
  api("/api/admin/points?id=" + encodeURIComponent(id) + "&limit=500").then(function (l) {
    DSLG[id] = l;
    if (T == TAB_DIST && DSO[id]) dsDraw();
  }, function () { /* the devices show without this line */ });
}
function dsEd(id, k, v) {
  var x = dsFind(id);
  if (!x) return;
  x[k] = v; x._dirty = true;
}
function mLabel(m) { return m == 12 ? "سنة" : (m == 1 ? "شهر" : (m == 2 ? "شهران" : (m >= 3 && m <= 10 ? m + " أشهر" : m + " شهراً"))); }
// the devices of a distributor: the ones that he activated last first, each as the card of the seller's page, with a line that
// says what he did (from the log of his points)
var DSS = {};
var SORTS_DS = [["act", "آخر تفعيل من الموزع"]];
function dsDevs(x) {
  var list = D.filter(function (v) { return v.dist === x.id; }), last = {}, cnt = {}, i, how = DSS[x.id] || "act";
  (DSLG[x.id] || []).forEach(function (lg) {
    if (lg.kind == "activate" && lg.mac) { if (!last[lg.mac]) last[lg.mac] = lg; cnt[lg.mac] = (cnt[lg.mac] || 0) + 1; }
  });
  list.sort(how != "act" && CMP[how] ? function (a, b) { return CMP[how](a, b) || t0(b.created) - t0(a.created); } : function (a, b) {
    var p = last[a.mac] ? t0(last[a.mac].ts) : 0, q = last[b.mac] ? t0(last[b.mac].ts) : 0;
    return q - p || t0(b.created) - t0(a.created);
  });
  var n = Math.min(list.length, DSN[x.id] || 10), h = "";
  for (i = 0; i < n; i++) {
    var lg = last[list[i].mac];
    // v54 (the owner: «نفس البطاقات تبع الأجهزة»): the same lines as the customers, with «⋯»
    h += typeof rowD == "function" ? rowD(list[i]) : cardD(list[i]);
  }
  if (h && typeof rowD == "function") h = '<section class="list">' + h + '</section>';
  return '<div class="dsdevs"><div class="selrow"><b>أجهزة الموزع (' + list.length + ')</b>' + selGroupBtn(x.id, list.length) + '</div>' +
    (list.length > 1 ? sortSel("dss-" + x.id, how, "DSS[\'" + x.id + "\']=this.value;dsDraw()", SORTS_DS.concat(SORTS_DV)) : "") + (h || '<div class="meta">لا أجهزة له بعد.</div>') +
    (list.length > n ? '<button class="btn more" onclick="DSN[\'' + x.id + '\']=' + (n + 20) + ';dsDraw()">عرض المزيد (' + (list.length - n) + ')</button>' : "") + '</div>';
}
function dsDetails(x) {
  var k = "'" + x.id + "'";
  return '<div class="det"><div class="meta">' + (x.username ? 'المستخدم <span class="mono">' + esc(x.username) + '</span> · ' : '') + 'بها اشتراك ' + dsWithSubs(x.id) + ' · آخر دخول: ' + (x.last_login ? ago(x.last_login) : 'لم يدخل بعد') + '</div>' + dlinkBox(x, "رابط التطبيق لزبائنه (يُربط الزبون به لوحده):") + dsDevs(x) +
    '<div class="row" style="margin-top:8px"><button class="btn" onclick="dsLog(' + k + ')">سجل النقاط</button><button class="btn" onclick="dsEdit(' + k + ')">' + (DSE[x.id] ? "إخفاء بيانات الموزع ⌃" : "بيانات الموزع ⌄") + '</button></div>' +
    (DSE[x.id] ? dsForm(x) : "") + '</div>';
}
function dsForm(x) {
  var k = "'" + x.id + "'";
  return '<label>الاسم</label><input type="text" value="' + esc(x.name) + '" oninput="dsEd(' + k + ',\'name\',this.value)">' +
    '<label>رقم واتساب (دولي بدون + ولا صفر)</label><input class="mono" type="text" inputmode="numeric" value="' + esc(x.phone) + '" oninput="dsEd(' + k + ',\'phone\',this.value)">' +
    '<label>رمز الموزع (3 أرقام، وهو آخر رابطه. إن غيّرته يتغير الرابط، والزبائن المرتبطون يبقون معه)</label><input class="mono" type="text" inputmode="numeric" maxlength="8" value="' + esc(x.code) + '" oninput="dsEd(' + k + ',\'code\',phoneOf(this.value))">' +
    '<label>ملاحظة</label><input type="text" value="' + esc(x.note) + '" oninput="dsEd(' + k + ',\'note\',this.value)">' +
    '<div class="foot"><label class="sw"><input type="checkbox" ' + (x.active ? "checked" : "") + ' onchange="dsEd(' + k + ',\'active\',this.checked)"> مفعّل</label>' +
    '<span class="row"><button class="btn" onclick="dsTest(' + k + ')">اختبار الرقم</button><button class="btn x" onclick="dsDel(' + k + ')">حذف</button></span></div>' +
    '<div class="row" style="margin-top:8px"><button class="btn" onclick="dsReset(' + k + ')">مفتاح عشوائي جديد</button><button class="btn pri" onclick="dsSave(' + k + ')">حفظ</button></div>' +
    '<label>اسم المستخدم للدخول</label><input class="mono" type="text" id="dsu-' + x.id + '" value="' + esc(x.username) + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<label>كلمة مرور جديدة (' + PWHINT + ')</label><input class="mono" type="text" id="dspw-' + x.id + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<div class="row" style="margin-top:8px"><button class="btn go" onclick="dsSetPw(' + k + ')">حفظ اسم المستخدم وكلمة المرور</button></div>';
}
function dsBody(x, extra) {
  var o = { id: x.id, name: (x.name || "").trim(), phone: String(x.phone || "").trim(), code: String(x.code || "").trim(), active: x.active !== false, note: (x.note || "").trim(), username: x.username || "" };
  for (var k in extra) o[k] = extra[k];
  return o;
}
function dsSave(id) {
  var x = dsFind(id);
  if (!x || DSBUSY) return;
  DSBUSY = true;
  api("/api/admin/distributors", "PUT", dsBody(x, {})).then(function () {
    DSBUSY = false; x._dirty = false; DSO[id] = false; DSE[id] = false;
    return dsReload(true).then(function () { say("تم حفظ الموزع"); });
  }).catch(function (e) { DSBUSY = false; fail(e); });
}
function dsReset(id) {
  var x = dsFind(id);
  if (!x || DSBUSY) return;
  if (!confirm("إنشاء مفتاح دخول جديد للموزع " + x.name + " ؟\nالمفتاح القديم يتوقف فوراً.")) return;
  DSBUSY = true;
  api("/api/admin/distributors", "PUT", dsBody(x, { resetSecret: true })).then(function (r) {
    DSBUSY = false; x._dirty = false;
    dsCred(x, r.secret, r.code, false);
    dsReload(true);
  }).catch(function (e) { DSBUSY = false; fail(e); });
}
function dsSetPw(id) {
  var x = dsFind(id), e = $("dspw-" + id), eu = $("dsu-" + id);
  if (!x || !e || !eu || DSBUSY) return;
  var pw = dsPass(e.value), un = dsUser(eu.value);
  if (!un) { say(un === null ? ERR["bad username"]() : "اكتب اسم المستخدم"); return; }
  if (!pw) { say(pw === null ? ERR["bad password"]() : "اكتب كلمة المرور الجديدة"); return; }
  if (!confirm("حفظ اسم المستخدم «" + un + "» وكلمة مرور جديدة للموزع " + x.name + " ؟\nدخوله القديم يتوقف فوراً.")) return;
  DSBUSY = true;
  api("/api/admin/distributors", "PUT", dsBody(x, { username: un, password: pw })).then(function (r) {
    DSBUSY = false; x._dirty = false;
    x.username = r.username || un;
    dsCred(x, r.secret, r.code, false);
    dsReload(true);
  }).catch(function (e) { DSBUSY = false; fail(e); });
}
function dsDel(id) {
  var x = dsFind(id);
  if (!x || DSBUSY) return;
  if (!confirm("حذف الموزع " + x.name + " نهائياً؟\nأجهزته (" + x.devices + ") تعود إليك كما هي، ورصيده (" + pts(x.points) + ") يُلغى، ويتوقف مفتاح دخوله.\nلا يمكن التراجع.")) return;
  DSBUSY = true;
  api("/api/admin/distributors?id=" + encodeURIComponent(id), "DELETE").then(function () {
    DSBUSY = false;
    delete DSO[id]; delete DSP[id];
    return Promise.all([dsReload(true), reloadD(true)]).then(function () { say("تم حذف الموزع"); });
  }).catch(function (e) { DSBUSY = false; fail(e); });
}
function dsTest(id) {
  var x = dsFind(id);
  if (x) window.open(waUrl(String(x.phone || "").replace(/\D/g, "")), "_blank");
}

// ---- finding a device: the words typed in a search box ---------------------------------------------------------
// Every word must be somewhere in the device (its MAC with or without the colons, its key, the name of the customer, its
// subscriptions: their names, their servers and their user names, and, on the seller's page, the name of its distributor).
// Arabic digits count as digits. The seller's and the distributor's pages use the same two functions.
function qTokens(q) {
  return String(q || "").replace(/[٠-٩۰-۹]/g, function (c) {
    var n = c.charCodeAt(0);
    return String(n >= 0x06f0 ? n - 0x06f0 : n - 0x0660);
  }).trim().toLowerCase().split(/\s+/).filter(Boolean);
}
function devMatch(d, toks, withOwner) {
  if (!toks.length) return true;
  var t = [d.mac, d.mac.replace(/:/g, ""), d.key || "", d.note || "", d.phone || "", String(d.phone || "").replace(/\D/g, "").replace(/^0+/, "")], hay, i;
  d.playlists.forEach(function (p) { t.push(subText(p)); });
  // the subscription the app plays now (its package and user), also when it was typed in the app and not given here
  if (d.sub && d.sub.pk) t.push(d.sub.pk + " " + (d.sub.pu || ""));
  if (withOwner && d.dist) t.push(distName(d.dist));
  hay = t.join(" ").toLowerCase();
  for (i = 0; i < toks.length; i++) {
    var w = toks[i], wn = w.replace(/[:\-]/g, "");
    if (hay.indexOf(w) < 0 && !(wn && hay.indexOf(wn) >= 0)) return false;
  }
  return true;
}
// the filters of the lists (the chips): the same on the seller's page and on the page of a distributor
var CHIPS = [["all", "الكل"], ["online", "متصل الآن"], ["active", "فعّال"], ["expired", "منتهٍ"], ["stopped", "موقوف"], ["waiting", "بانتظار التفعيل"], ["new", "جديد"], ["subs", "لها اشتراك"]];
function passFilter(d, f) {
  if (f == "all") return true;
  if (f == "new") return isNew(d);
  if (f == "subs") return d.playlists.length > 0;
  if (f == "soon") return isSoon(d);
  if (f == "fresh") return isFresh(d);
  if (f == "two") return isTwo(d);
  if (f == "over") return isOver(d);
  if (f == "online") return isOnline(d);
  if (f == "upd" || f == "old") return typeof verState == "function" && verState(d) == f;
  return d._st == f;
}
function countsOf(list) {
  var c = { all: 0, online: 0, active: 0, expired: 0, stopped: 0, waiting: 0, "new": 0, subs: 0, upd: 0, old: 0 };
  list.forEach(function (d) {
    c.all++; c[d._st]++; if (isNew(d)) c["new"]++; if (d.playlists.length) c.subs++; if (isOnline(d)) c.online++;
    var v = typeof verState == "function" ? verState(d) : ""; if (v) c[v]++;
  });
  return c;
}

// ---- the subscriptions of a device ---------------------------------------------------------------------------
// One component for the seller's page (w = "a": the devices are in D and are saved through /api/admin/devices) and for the
// page of a distributor (w = "d": DVL, /api/dist/device). A subscription is an M3U link, or a server of the seller with a
// user name and a password ("server" is its id; the Worker makes the link from the server's host, so a distributor never
// sees it).
//   "تحديث"               changes a subscription where it is: it keeps its id, so the card of the customer in the app stays the
//                         same card (his favourites and his last category stay with it)
//   "+ إضافة اشتراك جديد"  makes one more subscription (one more card in the app)
// Every change is saved at once (there is no "save" for the whole device). When the server does not accept it nothing
// changes, and what was typed stays in the form.
var SUBF = {};       // the form that is open, by MAC: {id, type, name, server, user, pass, url}; id "" is a new subscription
var MAXPL = 10;      // what the Worker keeps for a device

// who may not change a subscription ("" when the one looking at it may): the Worker keeps the same rule
function plServers() {
  if (ROLE == "dist") return DVSRV;
  return (S || []).filter(function (s) { return s.visible !== false; });
}
function plLock(p, d) {
  if (!p || !p.by) return "";
  // the seller may change or remove any subscription; a distributor not the seller's
  return ROLE == "dist" && p.by === "admin" ? "الإدارة" : "";
}
function plSrvName(id) {
  var l = plServers();
  for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i].nameAr || l[i].nameEn || "";
  return "";
}
// the user name and password of a subscription: typed (a server), or read from an M3U link (username=..&password=.., or
// /get/user/pass, /live/user/pass/...). null when there are none.
function plCreds(p) {
  if (!p) return null;
  if (isSrv(p)) return p.user && p.pass ? { u: String(p.user).trim(), p: String(p.pass).trim() } : null;
  var l = String(p.url || ""), q = /[?&]username=([^&#]+)/i.exec(l), w = /[?&]password=([^&#]+)/i.exec(l);
  var dec = function (x) { try { return decodeURIComponent(x.replace(/\+/g, " ")).trim(); } catch (er) { return x.trim(); } };
  if (q && w) return { u: dec(q[1]), p: dec(w[1]) };
  return null;
}
function isSrv(p) { return !!p && p.server != null && String(p.server) !== ""; }
function subDev(w, m) { return w == "d" ? dvFind(m) : find(m); }
function subFind(d, id) {
  for (var i = 0; i < d.playlists.length; i++) if (d.playlists[i].id === id) return d.playlists[i];
  return null;
}
// the host of a link, to say which one it is without showing the user name and the password that are in it
function subHost(u) {
  var m = /^[a-z]+:\/\/([^\/?#]+)/i.exec(String(u || ""));
  return m ? m[1] : String(u || "").slice(0, 40);
}
// what a subscription is called, in words (plain text: the lines of the list, and what the search looks in)
function subText(p) {
  if (isSrv(p)) return [p.name, plSrvName(p.server), p.user].filter(Boolean).join(" ");
  return [p.name, subHost(p.url)].filter(Boolean).join(" ");
}
function subLabel(p) {
  if (isSrv(p)) return [p.name || plSrvName(p.server) || "سيرفر", p.user].filter(Boolean).join(" · ");
  return [p.name || "M3U", subHost(p.url)].filter(Boolean).join(" · ");
}
function subNewId(d) {
  var id;
  do { id = newId(); } while (id.length < 4 || subFind(d, id));
  return id;
}

// where the lists are drawn again after a change
function subRedraw(w, m) {
  if (typeof QSUB != "undefined" && QSUB === m && w == QSW) { if (SUBF[m]) qsDraw(); else { QSUB = ""; closeModal(); } }
  if (w == "d") dvList();
  else viewRedraw();
}
function subFocus(m) {
  var e = document.getElementById("sbf-" + kid(m));
  if (e && e.scrollIntoView) { try { e.scrollIntoView({ block: "nearest" }); } catch (x) { /* an old browser */ } }
}

function subRow(w, d, p) {
  var m = d.mac, k = "'" + m + "'", W = "'" + w + "'", id = "'" + p.id + "'";
  if (SUBF[m] && SUBF[m].id === p.id) return subForm(w, d);
  var lock = plLock(p, d), srv = isSrv(p), sname = srv ? plSrvName(p.server) : "";
  var title = esc(p.name || sname || (srv ? "سيرفر" : "رابط M3U"));
  if (lock) {
    var what = srv ? (sname ? esc(sname) + " · " : "") + '<span class="mono">' + esc(p.user) + '</span>' : '<span class="mono">M3U</span>';
    return '<div class="sb lk"><span class="lkic">🔒</span><div class="sb-t"><b>' + title + '</b><small>' + what + ' · أضافه ' + esc(lock) + '، ولا يعدّله أو يحذفه غيره</small></div></div>';
  }
  var sub = srv ? (sname && p.name && p.name !== sname ? esc(sname) + " · " : "") + '<span class="mono">' + esc(p.user) + '</span>' : '<span class="mono">' + esc(subHost(p.url)) + '</span>';
  var subc = srv ? "" : ' class="ltr"';
  var warn = srv && !sname ? '<small class="warn">السيرفر محذوف أو مخفي: لا يصل هذا الاشتراك للزبون</small>' : "";
  var b = d._busy ? " disabled" : "";
  return '<div class="sb"><div class="sb-t"><b>' + title + '</b><small' + subc + '>' + sub + '</small>' + warn + '</div>' +
    '<div class="sb-a"><button class="btn sm" onclick="subOpen(' + W + ',' + k + ',' + id + ')"' + b + '>تحديث</button>' +
    '<button class="btn sm x" onclick="subDel(' + W + ',' + k + ',' + id + ')"' + b + '>حذف</button></div></div>';
}

function subForm(w, d) {
  var m = d.mac, k = "'" + m + "'", W = "'" + w + "'", f = SUBF[m], upd = !!f.id, srv = f.type == "server", sv = plServers();
  var enter = ' onkeydown="if(event.key===\'Enter\')subSave(' + W + ',' + k + ')"';
  var h = '<div class="sbf" id="sbf-' + kid(m) + '"><div class="sbf-h">' + (upd ? "تحديث هذا الاشتراك: يبقى نفس البطاقة عند الزبون" : "اشتراك جديد: يظهر بطاقة جديدة عند الزبون") + '</div>';
  if (sv.length) {
    h += '<div class="seg2"><button class="' + (srv ? "on" : "") + '" onclick="subType(' + W + ',' + k + ',\'server\')">من سيرفر</button>' +
      '<button class="' + (srv ? "" : "on") + '" onclick="subType(' + W + ',' + k + ',\'m3u\')">رابط M3U</button></div>';
  }
  if (srv) {
    var ops = '<option value="">— اختر السيرفر —</option>', found = false;
    sv.forEach(function (s) {
      var on = String(s.id) === String(f.server);
      if (on) found = true;
      ops += '<option value="' + esc(s.id) + '"' + (on ? " selected" : "") + '>' + esc(s.nameAr || s.nameEn || s.id) + (s.nameEn && s.nameAr ? " · " + esc(s.nameEn) : "") + '</option>';
    });
    if (f.server && !found) ops += '<option value="' + esc(f.server) + '" selected>سيرفر محذوف أو مخفي</option>';
    h += '<select class="sbsel" onchange="subEd(' + k + ',\'server\',this.value)">' + ops + '</select>' +
      '<div class="row2"><input class="mono" type="text" placeholder="اسم المستخدم" value="' + esc(f.user) + '" autocapitalize="off" autocomplete="off" spellcheck="false" oninput="subEd(' + k + ',\'user\',this.value)"' + enter + '>' +
      '<input class="mono" type="text" placeholder="كلمة المرور" value="' + esc(f.pass) + '" autocapitalize="off" autocomplete="off" spellcheck="false" oninput="subEd(' + k + ',\'pass\',this.value)"' + enter + '></div>';
  } else {
    h += '<input class="mono" type="text" placeholder="http://...get.php?username=...&password=..." value="' + esc(f.url) + '" autocapitalize="off" autocomplete="off" spellcheck="false" oninput="subEd(' + k + ',\'url\',this.value)"' + enter + '>';
  }
  h += '<input type="text" maxlength="60" placeholder="' + (srv ? "الاسم (فارغ = اسم السيرفر)" : "الاسم (اختياري)") + '" value="' + esc(f.name) + '" oninput="subEd(' + k + ',\'name\',this.value)"' + enter + '>' + (subMsgOn(w, f) ? subMsgBox(m, f) : "") +
    '<div class="row"><button class="btn ' + (upd ? "go" : "pri") + '" style="flex:1" onclick="subSave(' + W + ',' + k + ')"' + (d._busy ? " disabled" : "") + '>' + (upd ? "حفظ التحديث" : subMsgOn(w, f) && f.mk ? "إضافة الاشتراك وإرسال الرسالة" : "إضافة الاشتراك") + '</button>' +
    '<button class="btn" onclick="subCancel(' + W + ',' + k + ')"' + (d._busy ? " disabled" : "") + '>إلغاء</button></div></div>';
  return h;
}

// the subscriptions of a device with what can be done to them: the part of the details that matters most
function subBlock(w, d) {
  var m = d.mac, k = "'" + m + "'", W = "'" + w + "'", f = SUBF[m], h = "", n = d.playlists.length;
  d.playlists.forEach(function (p) { h += subRow(w, d, p); });
  if (f && !f.id) h += subForm(w, d);
  else if (n < MAXPL) h += '<button class="btn go sb-add" onclick="subOpen(' + W + ',' + k + ')"' + (d._busy ? " disabled" : "") + '>+ إضافة اشتراك جديد</button>';
  else h += '<div class="meta">وصلت إلى الحد الأقصى: ' + MAXPL + ' اشتراكات لهذا الجهاز</div>';
  return '<div class="sbs"><div class="sbh">اشتراكات الزبون' + (n ? ' <b>' + n + '</b>' : "") + '</div>' +
    (n || (f && !f.id) ? "" : '<div class="meta" style="margin:2px 4px 8px">لا يوجد اشتراك على هذا الجهاز بعد</div>') + h + '</div>';
}

// "تحديث" (with the id of a subscription) or "+ إضافة" (without one): the form is opened
function subOpen(w, m, id) {
  var d = subDev(w, m), f;
  if (!d || d._busy) return;
  if (id) {
    var p = subFind(d, id);
    if (!p || plLock(p, d)) return;
    f = isSrv(p) ? { id: id, type: "server", name: p.name || "", server: String(p.server), user: p.user || "", pass: p.pass || "", url: "" }
      : { id: id, type: "m3u", name: p.name || "", server: "", user: "", pass: "", url: p.url || "" };
  } else if (SUBF[m] && !SUBF[m].id) {
    if (!(w == "a" && T == TAB_ONE)) d._open = true;
    subRedraw(w, m); subFocus(m);
    return;
  } else {
    f = { id: "", type: plServers().length ? "server" : "m3u", name: "", server: "", user: "", pass: "", url: "" };
  }
  SUBF[m] = f;
  // the details open with the form: two steps, the form on top
  if (!d._open && !(w == "a" && T == TAB_ONE)) bk(function () { return (subDev(w, m) || {})._open; }, function () { subDev(w, m)._open = false; subRedraw(w, m); });
  if (!(w == "a" && T == TAB_ONE)) d._open = true;
  subRedraw(w, m);
  subFocus(m);
  bk(function () { return SUBF[m] === f; }, function () { subCancel(w, m); });
}
function subCancel(w, m) {
  delete SUBF[m];
  subRedraw(w, m);
}
function subType(w, m, t) {
  var f = SUBF[m];
  if (!f || f.type == t) return;
  f.type = t;
  subRedraw(w, m);
}
function subEd(m, k, v) {
  if (SUBF[m]) SUBF[m][k] = v;
  var t = document.getElementById("sbm-" + kid(m));
  if (t && SUBF[m] && k != "mt" && SUBF[m].mt == null) t.value = subMsgText(SUBF[m]);
}
// v48: the message goes together with a new subscription that the seller gives, in one press (the owner, 2026-12-16). f.mk: "try" a trial,
// "new" a subscription, "" no message; f.mh: how long the trial is; f.mt: the words when he changed them, else null
function subMsgOn(w, f) { return w != "d" && !f.id && typeof msgOk == "function" && msgOk(); }
var SUBH = ["24 ساعة", "12 ساعة", "6 ساعات", "3 ساعات", "يومين", "3 أيام"];
function subMsgText(f) {
  var s = f.type == "server" && f.server ? plSrvName(f.server) || "" : "";
  if (f.mk == "try") return "🎬 تمت إضافة باقة تجريبية" + (s ? "\n📡 على سيرفر: " + s : "") + "\n⏱ المدة: " + f.mh + "\n▶️ أغلق التطبيق وافتحه من جديد وابدأ المشاهدة\n✨ نرجو أن تنال إعجابكم ✨";
  if (f.mk == "new") return "🆕 تم تفعيل اشتراكك" + (s ? "\n📡 على سيرفر: " + s : "") + "\n▶️ أغلق التطبيق وافتحه من جديد وابدأ المشاهدة\n✨ نتمنى لكم مشاهدة ممتعة ✨";
  return "";
}
function subMsgBox(m, f) {
  if (f.mk == null) { f.mk = "try"; f.mh = SUBH[0]; f.mt = null; }
  var k = "'" + m + "'";
  var c = function (v, t) { return '<button type="button" class="chip' + (f.mk == v ? " on" : "") + '" onclick="subMk(' + k + ',\'' + v + '\')">' + t + '</button>'; };
  return '<div class="sbm"><div class="sbf-h">✉ الرسالة التي تصل الزبون مع الاشتراك</div><div class="chips">' + c("try", "🎬 تجربة") + c("new", "🆕 اشتراك") + c("", "بدون رسالة") + '</div>' +
    (f.mk == "try" ? '<label class="sbh2">مدة التجربة<select onchange="subMh(' + k + ',this.value)">' + SUBH.map(function (x) { return '<option' + (x == f.mh ? " selected" : "") + '>' + x + '</option>'; }).join("") + '</select></label>' : "") +
    (f.mk ? '<textarea id="sbm-' + kid(m) + '" maxlength="1000" oninput="subEd(' + k + ',\'mt\',this.value)">' + esc(f.mt == null ? subMsgText(f) : f.mt) + '</textarea>' +
      '<button type="button" class="btn sm" onclick="subMcopy(' + k + ')">📋 نسخ للواتساب</button>' : "") + '</div>';
}
function subMk(m, v) { var f = SUBF[m]; if (!f) return; f.mk = v; f.mt = null; subRedraw("a", m); }
function subMh(m, v) { var f = SUBF[m]; if (!f) return; f.mh = v; f.mt = null; subEd(m, "mh", v); }
function subMcopy(m) {
  var f = SUBF[m], d = find(m); if (!f) return;
  var x = String(f.mt == null ? subMsgText(f) : f.mt).trim();
  if (!x) { say("اكتب الرسالة أولاً"); return; }
  copyText(x);
  if (d && d.phone && waPhone(d)) window.open(waUrl(waPhone(d), x), "_blank");
}

// what is sent for a form: null (and the reason is said) when it is not complete
function subEntry(w, d, f) {
  var e = { name: (f.name || "").trim().slice(0, 60) }, old = f.id ? subFind(d, f.id) : null;
  if (f.type == "server") {
    var u = (f.user || "").trim(), pw = (f.pass || "").trim();
    if (!f.server) { say("اختر السيرفر"); return null; }
    if (!u || !pw) { say("اكتب اسم المستخدم وكلمة المرور"); return null; }
    if (/\s/.test(u + pw)) { say("اسم المستخدم وكلمة المرور بدون مسافات"); return null; }
    e.server = String(f.server); e.user = u; e.pass = pw;
  } else {
    var l = (f.url || "").trim();
    if (!l) { say("اكتب رابط M3U"); return null; }
    if (l.indexOf("://") < 0) l = "http://" + l;
    if (!/^https?:\/\/[^\s]+$/i.test(l)) { say("الرابط غير صحيح"); return null; }
    e.url = l;
  }
  if (!old && d.playlists.length >= MAXPL) { say("الحد الأقصى " + MAXPL + " اشتراكات لكل جهاز"); return null; }
  // the owner, 2026-12-13: the same subscription (the same user name and password, typed or inside an M3U link) is not added
  // twice to one device
  var mine = plCreds(e), twin = mine && d.playlists.filter(function (p) {
    if (old && p.id === old.id) return false;
    var c = plCreds(p);
    return c && c.u === mine.u && c.p === mine.p;
  })[0];
  if (twin) { say("هذا الاشتراك موجود على الجهاز من قبل: " + subLabel(twin)); return null; }
  e.id = f.id || subNewId(d);
  // the Worker keeps who added a subscription: the seller changing one leaves it the distributor's
  e.by = w == "d" ? ((DVM && DVM.id) || "") : (old && old.by ? old.by : "admin");
  return e;
}
// the whole list of the device, saved
function subPut(w, d, list) {
  if (w == "d") return api("/api/dist/device", "PUT", { mac: d.mac, playlists: list });
  // the date is not sent: the Worker keeps the one it has (a distributor may have renewed the device a minute ago)
  return api("/api/admin/devices", "PUT", { mac: d.mac, active: d.active !== false, note: (d.note || "").trim(), playlists: list });
}
function subSave(w, m) {
  var d = subDev(w, m), f = SUBF[m];
  if (!d || !f || d._busy) return;
  var e = subEntry(w, d, f);
  if (!e) return;
  var was = f.id ? subFind(d, f.id) : null, text = "", sent = null;
  if (subMsgOn(w, f) && f.mk) {
    text = String(f.mt == null ? subMsgText(f) : f.mt).trim();
    if (!text) { say("اكتب الرسالة أو اختر «بدون رسالة»"); return; }
  }
  var list = was ? d.playlists.map(function (p) { return p.id === f.id ? e : p; }) : d.playlists.concat([e]);
  d._busy = true;
  subRedraw(w, m);
  subPut(w, d, list).then(function () {
    // the subscription is saved: a message that fails must not make him add it a second time
    if (text) return msgPut([m], text).then(function (r) { sent = !!(r && r.changed); }, function () { sent = false; });
  }).then(function () {
    d._busy = false; d.playlists = list; delete SUBF[m];
    // the seller gave a subscription: the server marks the device as his (v35)
    if (w != "d" && list.length) d.mine = true;
    subRedraw(w, m);
    if (w == "d" && !was) dvTryGiven(m);
    say(was ? "تم تحديث الاشتراك في مكانه" : sent ? "انضاف الاشتراك ووصلت الرسالة للجهاز ✓" : sent === false ? "انضاف الاشتراك، بس الرسالة ما انبعتت: ابعتها من زر «✉ رسالة»" : "تمت إضافة الاشتراك");
  }).catch(function (er) {
    d._busy = false;
    subRedraw(w, m);
    fail(er);
  });
}
function subDel(w, m, id) {
  var d = subDev(w, m), p = d && subFind(d, id);
  if (!d || !p || d._busy || plLock(p, d)) return;
  if (!confirm("حذف هذا الاشتراك من الجهاز؟\nيختفي من التطبيق عند الزبون.")) return;
  var list = d.playlists.filter(function (x) { return x.id !== id; });
  d._busy = true;
  subRedraw(w, m);
  subPut(w, d, list).then(function () {
    d._busy = false; d.playlists = list;
    if (SUBF[m] && SUBF[m].id === id) delete SUBF[m];
    subRedraw(w, m);
    say("تم حذف الاشتراك");
  }).catch(function (er) {
    d._busy = false;
    subRedraw(w, m);
    fail(er);
  });
}

// =====================================================================================================
// the page of a distributor
// =====================================================================================================
var DVSRV = [], DVM = null, DVL = [], DVLOG = [], DVPLANS = [], DVF = "all", DVQ = "", DVSHOW = 50, DVLOAD = 0, DVADD = false, DVLG = false, DVBUSY = false;

function dvFind(m) {
  for (var i = 0; i < DVL.length; i++) if (DVL[i].mac === m) return DVL[i];
  return null;
}
function dvLogin() {
  var k = $("pw").value.replace(/[٠-٩۰-۹]/g, function (c) {
    var n = c.charCodeAt(0);
    return String(n >= 0x06f0 ? n - 0x06f0 : n - 0x0660);
  }).trim();
  var u = dsUser($("pu").value);
  if (!u || !k) { $("lmsg").textContent = "اكتب اسم المستخدم وكلمة المرور"; return; }
  if (!/^[\x20-\x7e]+$/.test(k) || u === null) { $("lmsg").textContent = "اسم المستخدم أو كلمة المرور غير صحيحة"; return; }
  ROLE = "dist";
  DK = k; DU = u;
  localStorage.setItem("dk", DK);
  if (DU) localStorage.setItem("du", DU); else localStorage.removeItem("du");
  lgBusy(true);
  localStorage.setItem("role", "dist");
  distLoad();
}
// the state from the server: the devices join the ones in the page (what is typed and not saved stays)
function dvMerge(list) {
  var old = {}, i, out = [];
  for (i = 0; i < DVL.length; i++) old[DVL[i].mac] = DVL[i];
  for (i = 0; i < list.length; i++) {
    var n = list[i], o = old[n.mac];
    if (o && (o._dirty || o._busy)) { o.last_seen = n.last_seen; out.push(o); continue; }
    if (o) { n._open = o._open; n._pick = o._pick; n._ref = o._ref; }
    out.push(prep(n));
  }
  DVL = out;
  DVLOAD = Date.now();
}
// the state of the distributor from the Worker (his points, his devices, his log); true when it was read
function distLoad(quiet) {
  return api("/api/dist/state").then(function (r) {
    DVM = r.me; DVPLANS = r.plans; DVLOG = r.log; DVSRV = r.servers || [];
    dvMerge(r.devices);
    $("login").style.display = "none";
    $("main").style.display = "block";
    $("tabs").style.display = "none";
    dvDraw();
    return true;
  }).catch(function (e) {
    if (quiet) { fail(e); return false; }
    // only a key that the Worker does not know is forgotten (a disabled account may be enabled again)
    if (e && e.status === 401) { localStorage.removeItem("dk"); localStorage.removeItem("du"); }
    $("login").style.display = "block";
    $("main").style.display = "none";
    $("lmsg").textContent = e && e.status === 429 ? "محاولات غلط كتير. جرّب بعد ربع ساعة" : e && e.status === 401 ? "اسم المستخدم أو كلمة المرور غير صحيحة" : (e && e.code === "disabled" ? "حسابك معطّل، تواصل مع الإدارة" : "تعذّر الاتصال بالخادم");
    lgBusy(false);
    return false;
  });
}
function dvReload(quiet) {
  var b = $("dvref");
  if (b) b.disabled = true;
  return distLoad(true).then(function (ok) {
    var b2 = $("dvref");
    if (b2) b2.disabled = false;
    if (!quiet && ok) say("تم التحديث");
  });
}
// coming back to the page after a while (from WhatsApp, say): it brings itself up to date
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && ROLE == "dist" && DK && DVLOAD && Date.now() - DVLOAD > 60000 && !DVBUSY) distLoad(true);
});

// v60: the trial requests of his customers, and the button that brings them to his Telegram
var DVTR = [], DVTG = null, DVTRA = false, DVTGW = false;
function dvTryLoad() {
  api("/api/dist/trials").then(function (l) { DVTR = Array.isArray(l) ? l : []; dvTryDraw(); }).catch(function () {});
  if (!DVTGW) api("/api/dist/telegram").then(function (r) { DVTG = r; dvTgDraw(); }).catch(function () {});
}
function dvTgDraw(msg) {
  var e = $("dvtg"), r = DVTG;
  if (!e) return;
  if (!r || (!r.set && !r.link)) { e.innerHTML = ""; return; }
  e.innerHTML = r.set
    ? '<div class="card" style="padding:10px 14px"><div class="row" style="justify-content:space-between"><span>✅ طلبات التجربة توصلك على تلغرام' + (r.name ? ' <small class="hint" style="display:inline">(' + esc(r.name) + ')</small>' : "") + '</span><button class="lnk" onclick="dvTgOff()">إلغاء الربط</button></div></div>'
    : '<div class="card"><b>📲 خلّي طلبات التجربة توصلك على تلغرام</b><div class="meta">اضغط الزر، وبيفتح تلغرام. اضغط «ابدأ» أو START، وارجع لهون.</div>' +
      '<div class="acts"><a class="btn go" style="text-decoration:none" target="_blank" rel="noopener" href="' + esc(r.link) + '" onclick="DVTGW=true">اربط تلغرام</a><button class="btn" onclick="dvTgCheck()">ضغطت ابدأ ✓</button></div>' +
      (msg ? '<div class="meta warn">' + esc(msg) + '</div>' : "") + '</div>';
}
function dvTgCheck(quiet) {
  return api("/api/dist/telegram", "POST", {}).then(function (r) {
    if (r.set) { DVTG = r; DVTGW = false; dvTgDraw(); say("تم ربط تلغرام ✓"); return; }
    if (r.error == "old") { DVTGW = false; dvTryLoad(); if (!quiet) say("انتهت مدة الرابط، اضغط «اربط تلغرام» من جديد"); return; }
    if (!quiet) dvTgDraw(r.error == "network" ? "تلغرام ما ردّ، جرّب بعد شوي" : "لسا ما وصلنا شي. افتح تلغرام واضغط «ابدأ»، وارجع جرّب.");
  }).catch(function (e) { if (!quiet) fail(e); });
}
function dvTgOff() {
  if (!confirm("إلغاء الربط؟ ما بقى توصلك طلبات التجربة على تلغرام.")) return;
  api("/api/dist/telegram", "DELETE").then(function () { DVTG = null; dvTryLoad(); }).catch(fail);
}
// back from Telegram: looked up by itself
document.addEventListener("visibilitychange", function () { if (!document.hidden && DVTGW && ROLE == "dist" && DK) dvTgCheck(true); });
function dvTryDraw() {
  var e = $("dvtry"); if (!e) return;
  var n = DVTR.filter(function (x) { return x.status == "new"; }), l = DVTRA ? DVTR : n;
  if (!DVTR.length) { e.innerHTML = ""; return; }
  e.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between"><b>🎁 طلبات التجربة' + (n.length ? ' <span class="tag">' + n.length + '</span>' : "") + '</b>' +
    (DVTR.length > n.length ? '<button class="btn sm" onclick="DVTRA=!DVTRA;dvTryDraw()">' + (DVTRA ? "الجديدة بس" : "عرض الكل") + '</button>' : "") + '</div>' +
    (l.length ? l.map(function (x) {
      var st = x.status == "new" ? '<span class="pill wait">جديد · ' + esc(ago(x.created)) + '</span>' : x.status == "done" ? '<span class="pill">تمّت</span>' : '<span class="pill off">مرفوض</span>';
      return '<div class="pl"><div class="head"><div class="names"><div class="mac">' + esc(x.mac) + '</div><small>' + (x.note ? esc(x.note) : "بدون اسم") + '</small></div>' + st + '</div>' +
        '<div class="meta">السيرفر: <b>' + esc(x.sname) + '</b>' + (x.phone ? ' · واتساب: <b class="mono" dir="ltr" style="unicode-bidi:isolate">' + esc(x.phone) + '</b>' : "") + '</div>' +
        '<div class="acts">' + (x.wa ? '<a class="btn go" style="text-decoration:none" target="_blank" rel="noopener" href="' + esc(waUrl(x.wa)) + '">واتساب الزبون</a>' : "") +
        (x.status == "new" ? '<button class="btn pri" onclick="dvTryAdd(' + Number(x.id) + ')">＋ أضف التجربة</button><button class="btn" onclick="dvTrySet(' + Number(x.id) + ',\'done\')">تمّت</button><button class="btn" onclick="dvTrySet(' + Number(x.id) + ',\'no\')">رفض</button>' : "") + '</div></div>';
    }).join("") : '<div class="meta">ما في طلبات جديدة.</div>') + '</div>';
}
function dvTrySet(id, st, quiet) {
  return api("/api/dist/trials", "PUT", { id: id, status: st }).then(function () {
    DVTR.forEach(function (x) { if (x.id == id) x.status = st; });
    dvTryDraw(); if (!quiet) say("تم");
  }).catch(function (e) { if (!quiet) fail(e); });
}
// the form of a new subscription on that device, with the server the customer chose
function dvTryAdd(id) {
  var x = DVTR.filter(function (y) { return y.id == id; })[0];
  if (!x) return;
  if (!dvFind(x.mac)) { say("الجهاز مو بقائمتك، اضغط «تحديث»"); return; }
  DVQ = x.mac; $("dvq").value = x.mac; dvList();
  subOpen("d", x.mac);
  var f = SUBF[x.mac];
  if (f && !f.id) {
    if (plServers().some(function (s) { return String(s.id) === String(x.server); })) { f.type = "server"; f.server = String(x.server); }
    f.name = f.name || "تجربة"; subRedraw("d", x.mac); subFocus(x.mac);
  }
  var c = $("dv-" + kid(x.mac)); if (c) c.scrollIntoView({ block: "start" });
}
// a new subscription on a device that asked for a trial: the request is done
function dvTryGiven(m) { DVTR.forEach(function (x) { if (x.mac == m && x.status == "new") dvTrySet(x.id, "done", true); }); }

function dvPlanLabel(p) { return p.months == 12 ? "سنة" : p.months + " أشهر"; }
function dvPrices() {
  return DVPLANS.map(function (p) { return dvPlanLabel(p) + " = " + pts(p.points); }).join(" · ");
}

// The page is built once (so that what the distributor has typed in the search box or in the form of a new device
// is never wiped by a refresh); a refresh only redraws what comes from the Worker: the header, the list and the log.
function dvDraw() {
  if (!$("dvlist")) {
    $("view").innerHTML = '<div class="card hdr" id="dvhead"></div><div id="dvtg"></div><div id="dvtry"></div>' +
      '<div class="bar"><input type="text" id="dvq" placeholder="ابحث: ماك، اسم الزبون، مستخدم الاشتراك..." value="' + esc(DVQ) + '" oninput="DVQ=this.value;DVSHOW=50;dvList()">' +
      '<button class="btn pri sm" id="dvaddb" onclick="dvToggleAdd()">+ جهاز</button></div>' +
      '<div id="dvadd">' + (DVADD ? dvAddForm() : "") + '</div>' +
      sortSel("dvs", DVS, "DVS=this.value;DVSHOW=50;dvList()", SORTS_DV) +
      '<div class="chips" id="dvchips"></div><div id="dvinfo"></div><div id="dvlist"></div><div id="dvmore"></div>' +
      '<div class="card" id="dvlog"></div><div class="card" id="dvact"></div>';
  }
  dvHead();
  dvList();
  dvLogBox();
  if (typeof dvActBox == "function") dvActBox();
  dvTryLoad();
}
function dvHead() {
  var me = DVM;
  $("dvhead").innerHTML = '<div class="row" style="justify-content:space-between"><b style="font-size:17px">' + esc(me.name) + '</b>' +
    '<button class="btn sm" onclick="logout()">خروج</button></div>' +
    '<div class="bal"><span>رصيدك</span><b id="dvbal">' + money(me.points) + '</b><span>' + (me.points >= 3 && me.points <= 10 ? "نقاط" : "نقطة") + '</span></div>' +
    '<div class="meta">' + dvPrices() + '</div>' +
    '<div class="meta">رقم واتساب الظاهر في الـQR لزبائنك: <span class="mono">+' + esc(me.phone) + '</span></div>' +
    (me.code ? '<div class="meta">رمزك للزبائن (يكتبه الزبون في التطبيق: الإعدادات ← الحساب ← رمز الموزع، فيظهر جهازه عندك تلقائياً): <b class="mono" style="font-size:16px">' + esc(me.code) + '</b> <button class="lnk" onclick="copyText(DVM.code)">نسخ</button></div>' : '') +
    dlinkBox(me, "رابط التطبيق لزبائنك. من يحمّله منه يظهر عندك لوحده بدون كتابة الرمز:");
}
function dvLogBox() {
  $("dvlog").innerHTML = '<div class="row" style="justify-content:space-between"><b>سجل نقاطك</b><button class="btn sm" onclick="DVLG=!DVLG;dvLogBox()">' + (DVLG ? "إخفاء ⌃" : "عرض ⌄") + '</button></div>' +
    (DVLG ? lgRows(DVLOG, false) : "");
}
// a search looks in all the devices (the chip that was on is put aside); without one the chip decides
function dvView() {
  var toks = qTokens(DVQ), out = [];
  DVL.forEach(function (d) {
    if (toks.length) { if (!devMatch(d, toks, false)) return; }
    else if (!passFilter(d, DVF)) return;
    out.push(d);
  });
  return out.sort(function (a, b) { return CMP[DVS](a, b) || t0(b.created) - t0(a.created); });
}
var DVS = "new";
function dvList() {
  if (!$("dvlist")) return;
  var q = DVQ.trim(), cn = countsOf(DVL), v = dvView(), n = Math.min(v.length, DVSHOW), h = "", i;
  $("dvchips").innerHTML = CHIPS.map(function (c) {
    return '<button class="chip' + (!q && DVF == c[0] ? " on" : "") + (q ? " dim" : "") + '" onclick="DVQ=\'\';$(\'dvq\').value=\'\';DVF=\'' + c[0] + '\';DVSHOW=50;dvList()">' + c[1] + ' <b>' + cn[c[0]] + '</b></button>';
  }).join("");
  DVV = v.map(function (d) { return d.mac; });
  for (var j in DVSEL) if (!dvFind(j)) delete DVSEL[j];
  $("dvinfo").innerHTML = '<div class="selrow"><span>' + (q ? "نتائج البحث في كل أجهزتك: " + v.length : (v.length > n ? "عرض " + n + " من " + v.length : v.length + " جهاز")) + '</span>' +
    '<span class="selact">' + (v.length || DVSELON ? '<button class="btn selb' + (DVSELON ? " pri" : "") + '" onclick="dvSelBtn()">' + (DVSELON ? "إلغاء التحديد" : "تحديد الكل") + '</button>' : "") +
    '<button class="lnk" id="dvref" onclick="dvReload()">↻ تحديث</button></span></div>';
  for (i = 0; i < n; i++) h += dvCard(v[i]);
  if (!h) {
    var mac = q ? normMac(q) : "";
    h = '<div class="card">' + (DVL.length ? "لا توجد نتائج" : "لا توجد أجهزة بعد. اضغط «+ جهاز»، أو اطلب من زبائنك كتابة رمزك في التطبيق فتظهر أجهزتهم هنا.") +
      (mac ? '<div class="row" style="margin-top:8px"><button class="btn go" onclick="dvToggleAdd(\'' + mac + '\',true)">+ إضافة الجهاز ' + mac + '</button></div>' : "") + '</div>';
  }
  $("dvlist").innerHTML = h;
  $("dvmore").innerHTML = v.length > n ? '<button class="btn" style="width:100%;margin-bottom:12px" onclick="DVSHOW+=50;dvList()">عرض المزيد (' + (v.length - n) + ')</button>' : "";
  dvBar();
}
// v50 (the owner: «زر تحديد الكل بكل خانة»): the distributor selects his devices and extends them in one go; the points are shown
// before, and each device is paid with its own reference (a retry never pays twice)
var DVSEL = {}, DVSELON = false, DVV = [];
function dvSelN() { var n = 0, k; for (k in DVSEL) n++; return n; }
function dvSelBtn() {
  if (DVSELON) { DVSELON = false; DVSEL = {}; dvList(); return; }
  DVSELON = true; DVSEL = {};
  DVV.forEach(function (m) { var d = dvFind(m); if (d && d._st != "stopped") DVSEL[m] = 1; });
  bk(function () { return DVSELON; }, function () { DVSELON = false; DVSEL = {}; dvList(); });
  dvList();
}
function dvSel(m, on) {
  if (on) DVSEL[m] = 1; else delete DVSEL[m];
  var e = $("dv-" + kid(m)); if (e) e.classList.toggle("sel", !!on);
  dvBar();
}
function dvBar() {
  var e = $("bulk"), n = dvSelN(), on = DVSELON && n > 0;
  if (!e) return;
  document.body.classList.toggle("hasbulk", on);
  e.style.display = on ? "flex" : "none";
  e.innerHTML = on ? '<b>محدد: ' + n + '</b><button class="btn go" onclick="dvBulkOpen()"' + (DVBUSY ? " disabled" : "") + '>تمديد / تفعيل</button>' +
    '<button class="btn" onclick="dvSelBtn()">إلغاء</button>' : "";
}
function dvBulkOpen() {
  var ms = Object.keys(DVSEL).filter(function (m) { var d = dvFind(m); return d && d._st != "stopped" && !isEver(d); });
  if (!ms.length || DVBUSY) return;
  modal('<h3 style="margin:0 0 6px">تمديد ' + ms.length + ' جهاز</h3><div class="meta">رصيدك ' + pts(DVM.points) + ' · يُضاف إلى المدة المتبقية لكل جهاز</div>' +
    '<div class="pick">' + DVPLANS.map(function (p) {
      var cost = p.points * ms.length;
      return '<button class="btn" onclick="dvBulkRun(' + p.months + ')"' + (cost > DVM.points ? " disabled" : "") + '>' + dvPlanLabel(p) + '<small>' + pts(cost) + '</small></button>';
    }).join("") + '</div><div class="row" style="margin-top:12px"><button class="btn" onclick="closeModal()">إلغاء</button></div>');
}
function dvBulkRun(months) {
  var p = null, ms = Object.keys(DVSEL).filter(function (m) { var d = dvFind(m); return d && d._st != "stopped" && !isEver(d); });
  DVPLANS.forEach(function (x) { if (x.months == months) p = x; });
  if (!p || !ms.length || DVBUSY) return;
  if (!confirm("تمديد " + ms.length + " جهاز لمدة " + dvPlanLabel(p) + " مقابل " + pts(p.points * ms.length) + "؟\nرصيدك بعد العملية: " + pts(DVM.points - p.points * ms.length) + ".")) return;
  closeModal();
  DVBUSY = true; dvBar();
  var i = 0, okN = 0;
  (function next() {
    if (i >= ms.length) {
      DVBUSY = false;
      if (!dvSelN()) DVSELON = false;
      dvList(); distLoad(true);
      say("تم: " + okN + (okN < ms.length ? " · لم ينجح: " + (ms.length - okN) + " (ما زالت محددة)" : "") + " · رصيدك " + DVM.points);
      return;
    }
    var m = ms[i++], d = dvFind(m);
    if (!d) { next(); return; }
    if (!d._ref) d._ref = randRef();
    say("جارٍ التنفيذ... " + i + " / " + ms.length);
    api("/api/dist/activate", "PUT", { mac: m, months: months, ref: d._ref }).then(function (r) {
      d._ref = ""; d.expiry = r.expiry; d.active = true; d._st = stOf(d); DVM.points = r.points; delete DVSEL[m]; okN++;
      var e = $("dvbal"); if (e) e.textContent = money(r.points);
      next();
    }, function (e) {
      if (e && e.code === "ref used") d._ref = "";
      if (e && e.code === "points") i = ms.length;
      next();
    });
  })();
}

function dvCard(d) {
  var m = d.mac, k = "'" + m + "'", s = d._st, b = d._busy ? " disabled" : "", acts = "";
  if (s != "stopped") acts += '<button class="btn go" onclick="dvPick(' + k + ')"' + b + '>' + (s == "active" ? "تمديد" : "تفعيل") + '</button>';
  acts += '<button class="btn" onclick="subOpen(\'d\',' + k + ')"' + b + '>+ اشتراك</button>' +
    '<button class="btn" onclick="dvOpen(' + k + ')">' + (d._open ? "إخفاء ⌃" : "تفاصيل ⌄") + '</button>';
  return '<div class="card dev' + (DVSEL[m] ? " sel" : "") + '" id="dv-' + kid(m) + '"><div class="head">' +
    (DVSELON && s != "stopped" ? '<label class="chk"><input type="checkbox"' + (DVSEL[m] ? " checked" : "") + ' onchange="dvSel(' + k + ',this.checked)"></label>' : "") +
    '<div class="names"><div class="mac">' + esc(m) + '</div><small>' + (d.note ? esc(d.note) : "بدون ملاحظة") + '</small></div>' + pillOf(d) +
    (DVSELON ? "" : '<button type="button" class="cum" title="أوامر" onclick="dvMenu(event,' + k + ')">⋯</button>') + '</div>' +
    '<div class="meta">' + metaOf(d) + '</div>' +
    (s == "stopped" ? '<div class="meta warn">موقوف من الإدارة: لا يمكن تفعيله، تواصل معها</div>' : "") +
    '<div class="acts">' + acts + '</div>' +
    (d._pick && s != "stopped" ? dvPickBox(d) : "") + (d._open ? dvDetails(d) : "") + '</div>';
}

function dvPickBox(d) {
  if (isEver(d)) return '<div class="pick"><span>♾ تفعيل هذا الجهاز دائم، ما بيحتاج تمديد.</span></div>';
  var k = "'" + d.mac + "'", poor = DVM.points;
  var h = '<div class="pick"><span>' + (d._st == "active" ? "تمديد بـ (يُضاف إلى المدة المتبقية)" : "تفعيل لمدة") + ' · رصيدك ' + pts(poor) + '</span>';
  DVPLANS.forEach(function (p) {
    var no = p.points > poor || d._busy;
    h += '<button class="btn" onclick="dvActivate(' + k + ',' + p.months + ')"' + (no ? " disabled" : "") + '>' + dvPlanLabel(p) + '<small>' + pts(p.points) + '</small></button>';
  });
  return h + '</div>';
}
function dvPick(m) {
  var d = dvFind(m);
  if (!d) return;
  d._pick = !d._pick;
  // one reference for the whole tap, so that a double tap or a retry is paid once
  if (d._pick) d._ref = randRef();
  dvList();
  if (d._pick) bk(function () { return (dvFind(m) || {})._pick; }, function () { dvFind(m)._pick = false; dvList(); });
}
function dvOpen(m) {
  var d = dvFind(m);
  if (!d) return;
  d._open = !d._open;
  dvList();
  if (d._open) bk(function () { return (dvFind(m) || {})._open; }, function () { dvFind(m)._open = false; dvList(); });
}
function dvActivate(m, months) {
  var d = dvFind(m), p = null;
  if (!d || d._busy || DVBUSY) return;
  if (isEver(d)) { say("تفعيل هذا الجهاز دائم"); return; }
  DVPLANS.forEach(function (x) { if (x.months == months) p = x; });
  if (!p) return;
  if (!confirm((d._st == "active" ? "تمديد" : "تفعيل") + " الجهاز " + m + (d.note ? " (" + d.note + ")" : "") + " لمدة " + dvPlanLabel(p) + " مقابل " + pts(p.points) + "؟\nرصيدك بعد العملية: " + pts(DVM.points - p.points) + ".")) return;
  if (!d._ref) d._ref = randRef();
  d._busy = true; DVBUSY = true;
  dvList();
  api("/api/dist/activate", "PUT", { mac: m, months: months, ref: d._ref }).then(function (r) {
    d._busy = false; DVBUSY = false; d._pick = false; d._ref = "";
    d.expiry = r.expiry; d.active = true; d._st = stOf(d);
    DVM.points = r.points;
    var e = $("dvbal");
    if (e) e.textContent = money(r.points);
    dvList();
    say((r.replay ? "كان مدفوعاً من قبل: " : "تم التفعيل: ") + "حتى " + String(r.expiry).slice(0, 10) + " · رصيدك " + r.points);
    distLoad(true);   // the log and the balance, as the server has them
  }).catch(function (e) {
    d._busy = false; DVBUSY = false;
    // the reference of this tap was paid already for another length (an answer that was lost): a new tap, a new reference
    if (e && e.code === "ref used") { d._ref = ""; d._pick = false; }
    dvList(); fail(e);
    if (e && (e.code === "changed" || e.code === "stopped" || e.code === "ref used")) distLoad(true);
  });
}

// ---- the details of a device: its subscriptions and the name of the customer (both are saved at once) ----
function dvDetails(d) {
  var k = "'" + d.mac + "'";
  return '<div class="det">' + subBlock("d", d) +
    '<label>ملاحظة (اسم الزبون): تُحفظ عند الخروج من الخانة</label><input type="text" value="' + esc(d.note) + '" onchange="dvNote(' + k + ',this.value)">' +
    '<div class="dfoot">سُجّل ' + esc(fmt(d.created)) + ' · الاشتراكات لا تستهلك نقاطاً</div>' +
    '<div class="row" style="margin-top:8px"><button class="btn" onclick="dvPin(' + k + ')">إعادة تعيين رمز الباقات</button></div></div>';
}
// the customer forgot the code of his hidden packages (see pinBox in panel.js)
function dvPin(m) {
  var d = dvFind(m);
  if (d) pinBox(m, d.note, "dvPinGo");
}
function dvPinGo(m) {
  closeModal();
  if (!dvFind(m)) return;
  api("/api/dist/pinreset", "PUT", { mac: m }).then(function () {
    say("تم: يُمسح الرمز من جهاز الزبون خلال دقائق");
  }).catch(fail);
}
function dvNote(m, v) {
  var d = dvFind(m);
  if (!d) return;
  v = v.trim();
  var was = d.note || "";
  if (v === was.trim()) return;
  d.note = v;
  api("/api/dist/device", "PUT", { mac: m, note: v }).then(function () {
    say("تم حفظ الاسم");
    var s = document.querySelector("#dv-" + kid(m) + " .names small");
    if (s) s.textContent = v || "بدون ملاحظة";
  }).catch(function (e) {
    d.note = was;
    dvList();
    fail(e);
  });
}

// ---- add a device ----
function dvAddForm(pre) {
  return '<div class="card"><label>الماك (من شاشة الزبون، بالنقطتين أو بدونهما)</label>' +
    '<input class="mono" type="text" id="dvm" placeholder="AA:BB:CC:DD:EE:FF" value="' + esc(pre || "") + '" autocapitalize="characters" autocomplete="off">' +
    '<label>المفتاح Device Key (6 أرقام من شاشة الزبون)</label>' +
    '<input class="mono" type="text" id="dvk" inputmode="numeric" maxlength="12" autocomplete="off">' +
    '<small class="hint">المفتاح مطلوب إن كان الزبون قد فتح التطبيق من قبل. لجهاز جديد لم يفتح التطبيق بعد يمكن تركه فارغاً.</small>' +
    '<label>اسم الزبون (اختياري)</label><input type="text" id="dvn">' +
    '<div class="row" style="margin-top:10px"><button class="btn pri" onclick="dvAdd()">إضافة</button><button class="btn" onclick="dvToggleAdd()">إلغاء</button></div>' +
    '<small class="hint">بدل ذلك يمكن للزبون كتابة رمزك في التطبيق (الإعدادات ← الحساب ← رمز الموزع) فيظهر جهازه هنا تلقائياً.</small></div>';
}
function dvToggleAdd(pre, force) {
  DVADD = force ? true : !DVADD;
  $("dvadd").innerHTML = DVADD ? dvAddForm(pre) : "";
  if (DVADD) $("dvm").focus();
  if (DVADD) bk(function () { return DVADD && !!$("dvm"); }, function () { dvToggleAdd(); });
}
function dvAdd() {
  var m = normMac($("dvm").value);
  if (!m) { say("الماك غير صحيح: 12 خانة من 0-9 و A-F"); return; }
  var key = $("dvk").value.trim();
  if (DVBUSY) return;
  DVBUSY = true;
  api("/api/dist/devices", "PUT", { mac: m, key: key, note: $("dvn").value.trim().slice(0, 500) }).then(function (r) {
    DVBUSY = false; DVADD = false;
    DVQ = m; DVF = "all"; DVSHOW = 50;
    // the page is not rebuilt by a refresh: the form is closed and the search shows the new device
    $("dvadd").innerHTML = "";
    $("dvq").value = m;
    return distLoad(true).then(function () {
      say(r.created ? "تمت إضافة الجهاز وهو بانتظار التفعيل" : (r.mine ? "هذا الجهاز موجود في قائمتك" : "تمت إضافة جهاز الزبون إلى قائمتك"));
    });
  }).catch(function (e) { DVBUSY = false; fail(e); });
}
