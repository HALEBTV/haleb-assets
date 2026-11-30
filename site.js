// The tab «الموقع» of the panel: the site that customers open to download the apps (halepsat.org).
// What is written here is kept in the Worker as ONE content and saved with one button: the apps (name, link, Downloader
// code, logo, order, hidden), the banner at the top of the page (a picture, a text, or both), the texts, the WhatsApp
// numbers, and the counts of the page and the downloads.
// Loaded before panel.js (it uses $, esc, say, api, copyText, linkRow, TAB_SITE of the panel).

var SITE = null, SITEI = null, SST = null, SSTF = false, SDIRTY = false, SSAVING = false, SOPEN = {}, SERR = "";

function sMark() {
  if (!SDIRTY) { SDIRTY = true; sBar(); }
}
function sBar() {
  var e = $("sbar");
  if (!e) return;
  e.className = "sitebar" + (SDIRTY ? " on" : "");
  var b = $("sbtn");
  if (b) { b.disabled = SSAVING; b.textContent = SSAVING ? "جارٍ الحفظ..." : "حفظ التغييرات"; }
}
window.addEventListener("beforeunload", function (e) {
  if (SDIRTY) { e.preventDefault(); e.returnValue = ""; }
});

// ---- loading ------------------------------------------------------------------------------------------------------
var STT = 0; // when the counts were read
function sStatsRefresh(force) {
  if (!force && Date.now() - STT < 20000) return;
  STT = Date.now();
  // (the home page shows a part of these counts; SSTF: they could not be read, so that it shows nothing)
  api("/api/admin/site/stats?days=30").then(function (r) {
    if (r && r.ok) { SST = r; SSTF = false; if (T == TAB_SITE) sRenderStats(); else if (T == TAB_HOME) homeSite(); }
    else { SSTF = true; if (T == TAB_HOME) homeSite(); }
  }, function () { SSTF = true; if (T == TAB_HOME) homeSite(); });
}

function siteLoad() {
  SERR = "";
  var stats = api("/api/admin/site/stats?days=30").then(function (r) { return r && r.ok ? r : null; }, function () { return null; });
  Promise.all([api("/api/admin/site"), stats]).then(function (r) {
    if (!r[0] || !r[0].doc) throw new Error("404");
    SITE = r[0].doc;
    SITEI = r[0];
    SST = r[1];
    STT = Date.now();
    SDIRTY = false;
    SOPEN = {};
    if (T == TAB_SITE) rSite();
  }).catch(function (e) {
    SERR = e && e.message === "404" ? "هذه النسخة من الخادم لا تحتوي ميزة الموقع بعد." : "";
    if (!SERR) fail(e);
    if (T == TAB_SITE) rSite();
  });
}

// ---- the page of the tab --------------------------------------------------------------------------------------------
function rSite() {
  if (!SITE) {
    $("view").innerHTML = '<div class="card">' + (SERR ? esc(SERR) + '<div class="row" style="margin-top:10px"><button class="btn" onclick="SERR=\'\';rSite()">إعادة المحاولة</button></div>' : "جارٍ التحميل...") + '</div>';
    if (!SERR) siteLoad();
    return;
  }
  var h = SITEI.hosts || {};
  var s = SITE.settings;
  sBannerFix();
  $("view").innerHTML =
    '<div class="card"><b>موقع الزبائن</b>' +
    '<div class="hint">الصفحة التي يفتحها الزبون لتحميل التطبيقات. ما تكتبه هنا يظهر فيها بعد الحفظ (خلال دقيقة تقريباً).</div>' +
    (SITEI.seed ? '<div class="swarn">هذا هو المحتوى الأولي للموقع. عدّل ما تريد ثم اضغط «حفظ التغييرات» ليصبح محتواك.</div>' : "") +
    (h.site ? linkRow("الدومين الرئيسي", "https://" + h.site) : "") +
    (h.preview && h.preview !== h.site ? linkRow("عنوان المعاينة (للتجربة)", "https://" + h.preview) : "") +
    '<div class="row" style="margin-top:10px"><a class="btn" target="_blank" rel="noopener" href="https://' + esc(h.preview || h.site || "") + '/">فتح الموقع</a></div></div>' +
    '<div id="sstats"></div>' +
    '<div class="card" id="sbanner"></div>' +
    '<div class="card"><div class="row" style="justify-content:space-between"><b id="scnt">التطبيقات</b><button class="btn sm" onclick="sAppAdd()">+ تطبيق</button></div><div id="sapps"></div></div>' +
    '<div class="card"><b>النصوص</b>' +
    sIn("brand", "اسم الشركة (العنوان الكبير)") + sIn("tagline", "الجملة تحت الاسم") +
    sIn("title", "عنوان الصفحة (يظهر في المتصفح ونتائج البحث)") + sIn("desc", "وصف الصفحة (يظهر عند مشاركة الرابط)") +
    '<label>مميزات الشركة (كل ميزة في سطر)</label><textarea rows="5" oninput="sFeat(this.value)">' + esc(s.features.join("\n")) + '</textarea>' +
    sIn("footer", "نص أسفل الصفحة") + '</div>' +
    '<div class="card"><b>إعلان أعلى الصفحة</b>' +
    '<label class="sw" style="margin-top:10px"><input type="checkbox" ' + (s.announce.on ? "checked" : "") + ' onchange="sAnn(\'on\',this.checked)"> إظهار الإعلان</label>' +
    '<label>نص الإعلان</label><input type="text" value="' + esc(s.announce.text) + '" oninput="sAnn(\'text\',this.value)">' +
    '<label>رابط عند الضغط عليه (اختياري)</label><input class="mono" type="text" value="' + esc(s.announce.url) + '" oninput="sAnn(\'url\',this.value)"></div>' +
    '<div class="card" id="scontact"></div>' +
    '<div class="sitebar' + (SDIRTY ? " on" : "") + '" id="sbar"><b>تغييرات غير محفوظة</b><button class="btn pri" id="sbtn" onclick="sSave()">حفظ التغييرات</button></div>';
  sRenderStats();
  sRenderBanner();
  sRenderApps();
  sRenderContact();
  sBar();
  sStatsRefresh();
}

function sIn(k, lab) {
  return '<label>' + lab + '</label><input type="text" value="' + esc(SITE.settings[k]) + '" oninput="sSet(\'' + k + '\',this.value)">';
}
function sSet(k, v) { SITE.settings[k] = v; sMark(); }
function sAnn(k, v) { SITE.settings.announce[k] = v; sMark(); }
function sFeat(v) { SITE.settings.features = v.split("\n"); sMark(); }

// ---- the banner at the top of the page: a picture, a text, or both ----------------------------------------------------
var BN_MAX = 250000; // letters of the picture (the Worker takes 280000 at most)
function sBannerFix() {
  var s = SITE.settings, b = s.banner;
  if (!b || typeof b !== "object") b = s.banner = { on: true, image: "", w: 0, h: 0, title: "", text: "", url: "" };
  b.on = b.on !== false;
  b.image = typeof b.image === "string" ? b.image : "";
  b.w = b.image ? (b.w | 0) : 0;
  b.h = b.image ? (b.h | 0) : 0;
  b.title = typeof b.title === "string" ? b.title : "";
  b.text = typeof b.text === "string" ? b.text : "";
  b.url = typeof b.url === "string" ? b.url : "";
}
function sBn(k, v) { SITE.settings.banner[k] = v; sMark(); }
function sBnOn(v) { sBn("on", v); sRenderBanner(); }
function sRenderBanner() {
  var e = $("sbanner");
  if (!e) return;
  var b = SITE.settings.banner;
  e.innerHTML = '<b>البانر (أعلى الصفحة)</b>' +
    '<div class="hint">صورة أو كتابة أو الاثنان معاً. إذا تركتهما فارغين يظهر اسم الشركة والجملة تحتها.</div>' +
    '<label class="sw" style="margin-top:10px"><input type="checkbox" ' + (b.on ? "checked" : "") + ' onchange="sBnOn(this.checked)"> إظهار البانر في الصفحة</label>' +
    '<div class="bnprev' + (b.on ? "" : " dim") + '">' + (b.image ? '<img src="' + esc(b.image) + '" alt="">' : '<div class="none">لا توجد صورة: يظهر النص فقط</div>') + '</div>' +
    (b.image ? '<div class="hint">' + (b.w && b.h ? '<span dir="ltr">' + b.w + '×' + b.h + '</span> بكسل · ' : '') + Math.round(b.image.length * 0.75 / 1024) + ' كيلوبايت تقريباً</div>' : '') +
    '<div class="row" style="margin-top:8px"><label class="btn filebtn">' + (b.image ? "تغيير الصورة" : "اختيار صورة") + '<input type="file" accept="image/*" onchange="sBannerPic(this)"></label>' +
    (b.image ? '<button class="btn x" onclick="sBannerNoPic()">إزالة الصورة</button>' : "") + '</div>' +
    '<div class="hint">الأفضل صورة عرضية مثل <span dir="ltr">1100×600</span>. تُصغَّر تلقائياً لتبقى الصفحة خفيفة.</div>' +
    '<label>العنوان (اختياري)</label><input type="text" maxlength="80" value="' + esc(b.title) + '" oninput="sBn(\'title\',this.value)">' +
    '<label>النص تحت العنوان (اختياري)</label><textarea rows="3" maxlength="300" oninput="sBn(\'text\',this.value)">' + esc(b.text) + '</textarea>' +
    '<label>رابط عند الضغط على البانر (اختياري)</label><input class="mono" type="text" placeholder="https://..." value="' + esc(b.url) + '" oninput="sBn(\'url\',this.value)">';
}
function sBannerNoPic() {
  var b = SITE.settings.banner;
  b.image = ""; b.w = 0; b.h = 0;
  sMark(); sRenderBanner();
}
// the picture is made smaller here (1100 px at most, wide or high) so that the page stays light: WebP, then a lower
// quality, then a smaller picture, until it is under BN_MAX letters (null when it cannot be made light enough)
function sBannerEncode(img) {
  var w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
  var k = Math.min(1, 1100 / w0, 1100 / h0);
  var w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
  var qs = [0.85, 0.75, 0.65, 0.55, 0.45], webp = true, i, u, c, g;
  for (var step = 0; step < 8 && w >= 300; step++) {
    c = document.createElement("canvas");
    c.width = w; c.height = h;
    g = c.getContext("2d");
    g.drawImage(img, 0, 0, w, h);
    if (webp) {
      for (i = 0; i < qs.length; i++) {
        u = c.toDataURL("image/webp", qs[i]);
        if (u.indexOf("data:image/webp") !== 0) { webp = false; break; }
        if (u.length <= BN_MAX) return { uri: u, w: w, h: h };
      }
    }
    if (!webp) { // a browser that cannot write WebP: JPEG, with the colour of the page behind what is clear
      g.globalCompositeOperation = "destination-over";
      g.fillStyle = "#0B1220";
      g.fillRect(0, 0, w, h);
      for (i = 0; i < qs.length; i++) {
        u = c.toDataURL("image/jpeg", qs[i]);
        if (u.length <= BN_MAX) return { uri: u, w: w, h: h };
      }
    }
    w = Math.round(w * 0.85); h = Math.round(h * 0.85);
  }
  return null;
}
function sBannerPic(inp) {
  var f = inp.files && inp.files[0];
  if (!f) return;
  if (!/^image\//.test(f.type)) { say("اختر ملف صورة"); inp.value = ""; return; }
  var fr = new FileReader();
  fr.onload = function () {
    var img = new Image();
    img.onload = function () {
      inp.value = "";
      if (!(img.naturalWidth || img.width) || !(img.naturalHeight || img.height)) { say("تعذّر قراءة الصورة"); return; }
      var u = sBannerEncode(img);
      if (!u) { say("الصورة معقّدة جداً، اختر صورة أبسط"); return; }
      var b = SITE.settings.banner;
      b.image = u.uri; b.w = u.w; b.h = u.h;
      sMark(); sRenderBanner();
    };
    img.onerror = function () { inp.value = ""; say("تعذّر قراءة الصورة"); };
    img.src = fr.result;
  };
  fr.onerror = function () { inp.value = ""; say("تعذّر قراءة الصورة"); };
  fr.readAsDataURL(f);
}

// ---- the contact: WhatsApp numbers, Telegram, Facebook --------------------------------------------------------------
function sRenderContact() {
  var e = $("scontact");
  if (!e) return;
  var s = SITE.settings, h = '<div class="row" style="justify-content:space-between"><b>التواصل</b><button class="btn sm" onclick="sWaAdd()">+ رقم</button></div>' +
    '<div class="hint">أرقام واتساب بالصيغة الدولية بدون + ولا صفر في أولها، مثل 905374566687.</div>';
  s.wa.forEach(function (w, i) {
    h += '<div class="row2"><input type="text" placeholder="البلد" value="' + esc(w.label) + '" oninput="sWa(' + i + ',\'label\',this.value)" style="flex:1">' +
      '<input class="mono" type="text" inputmode="numeric" placeholder="905374566687" value="' + esc(w.phone) + '" oninput="sWa(' + i + ',\'phone\',this.value)" style="flex:2">' +
      '<button class="btn sm x" onclick="sWaDel(' + i + ')">✕</button></div>';
  });
  h += sIn("waMsg", "الرسالة التي تُكتب تلقائياً عند فتح المحادثة") +
    '<label>تيليغرام: الاسم الظاهر ثم الرابط (اتركه فارغاً لإخفائه)</label><div class="row2"><input type="text" value="' + esc(s.tg.label) + '" oninput="sSoc(\'tg\',\'label\',this.value)" style="flex:1"><input class="mono" type="text" placeholder="https://t.me/..." value="' + esc(s.tg.url) + '" oninput="sSoc(\'tg\',\'url\',this.value)" style="flex:2"></div>' +
    '<label>فيسبوك: الاسم الظاهر ثم الرابط (اتركه فارغاً لإخفائه)</label><div class="row2"><input type="text" value="' + esc(s.fb.label) + '" oninput="sSoc(\'fb\',\'label\',this.value)" style="flex:1"><input class="mono" type="text" placeholder="https://facebook.com/..." value="' + esc(s.fb.url) + '" oninput="sSoc(\'fb\',\'url\',this.value)" style="flex:2"></div>';
  e.innerHTML = h;
}
function sWa(i, k, v) { SITE.settings.wa[i][k] = v; sMark(); }
function sWaAdd() { SITE.settings.wa.push({ label: "", phone: "" }); sMark(); sRenderContact(); }
function sWaDel(i) { SITE.settings.wa.splice(i, 1); sMark(); sRenderContact(); }
function sSoc(k, f, v) { SITE.settings[k][f] = v; sMark(); }

// ---- the apps -----------------------------------------------------------------------------------------------------
// the name of the stable link made from a name (the Worker makes the same)
function sSlugOf(name, skip) {
  var b = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 20).replace(/-+$/, "") || "app";
  var taken = {};
  SITE.apps.forEach(function (a, i) { if (i !== skip) taken[a.slug] = true; });
  var s = b, n = 2;
  while (taken[s]) s = b + "-" + n++;
  return s;
}
function sGet(a) { return "https://" + ((SITEI.hosts || {}).get || "get.halepsat.org") + "/" + a.slug; }

function sAppCard(a, i) {
  var open = !!SOPEN[i], off = a.visible === false, main = SITE.settings.main === a.slug && !!a.slug;
  var logo = a.logo ? '<img src="' + esc(a.logo) + '">' : esc(Array.from(a.name || "?")[0]);
  var c = sCounts(a.slug);
  var h = '<div class="card sapp' + (off ? " dim" : "") + '"><div class="head">' +
    '<div class="logo slogo">' + logo + '</div>' +
    '<div class="names"><b>' + (main ? "★ " : "") + esc(a.name || "جديد") + '</b><small>' + (a.code ? esc(a.code) : "بلا كود") + '</small></div>' +
    (off ? '<span class="pill off">مخفي</span>' : "") +
    '<button class="btn sm" onclick="sAppMove(' + i + ',-1)">↑</button><button class="btn sm" onclick="sAppMove(' + i + ',1)">↓</button>' +
    '<button class="btn sm" onclick="sAppOpen(' + i + ')">✎</button></div>';
  if (open) {
    h += '<div class="sform">' +
      '<label>اسم التطبيق</label><input type="text" value="' + esc(a.name) + '" oninput="sApp(' + i + ',\'name\',this.value)">' +
      '<label>رابط التحميل (يفتحه الزبون عند الضغط على «تحميل»)</label><input class="mono" type="text" placeholder="https://..." value="' + esc(a.url) + '" oninput="sApp(' + i + ',\'url\',this.value)">' +
      '<label>كود Downloader (أرقام فقط)</label><input class="mono" type="text" inputmode="numeric" value="' + esc(a.code) + '" oninput="sApp(' + i + ',\'code\',this.value)">' +
      '<label>الشعار</label><div class="row"><div class="logo slogo big">' + logo + '</div>' +
      '<label class="btn filebtn">اختيار صورة<input type="file" accept="image/*" onchange="sLogo(' + i + ',this)"></label>' +
      (a.logo ? '<button class="btn x" onclick="sApp(' + i + ',\'logo\',\'\');sRenderApps()">إزالة</button>' : "") + '</div>' +
      '<label>الرابط الثابت (لا يتغير ولو غيّرت رابط التحميل، وكل ضغطة عليه تُحسب)</label>' +
      '<div class="row" style="flex-wrap:nowrap"><input class="mono" type="text" readonly value="' + esc(sGet(a)) + '" onfocus="this.select()" style="flex:1;min-width:0"><button class="btn" onclick="copyText(\'' + esc(sGet(a)) + '\')">نسخ</button></div>' +
      (a._new ? "" : '<small class="hint">يبقى كما هو بعد الحفظ حتى لا تنكسر الروابط التي أرسلتها للزبائن.</small>') +
      '<label class="sw" style="margin-top:10px"><input type="radio" name="smain" ' + (main ? "checked" : "") + ' onchange="sMain(' + i + ')"> التطبيق الرئيسي: شعاره هو أيقونة الصفحة وصورة الرابط عند مشاركته</label>' +
      '<label class="sw" style="margin-top:8px"><input type="checkbox" ' + (off ? "" : "checked") + ' onchange="sApp(' + i + ',\'visible\',this.checked);sRenderApps()"> ظاهر في الموقع</label>' +
      (c ? '<div class="foot"><span>الضغطات</span><span>اليوم ' + c.d1 + ' · 7 أيام ' + c.d7 + ' · الكل ' + c.all + '</span></div>' : "") +
      '<div class="row" style="margin-top:12px"><button class="btn x" onclick="sAppDel(' + i + ')">حذف التطبيق</button></div></div>';
  }
  return h + '</div>';
}
function sRenderApps() {
  var e = $("sapps");
  if (!e) return;
  e.innerHTML = SITE.apps.map(sAppCard).join("") || '<div class="hint">لا توجد تطبيقات. اضغط «+ تطبيق».</div>';
  var n = $("scnt");
  if (n) n.textContent = "التطبيقات (" + SITE.apps.length + ")";
}
function sApp(i, k, v) {
  var a = SITE.apps[i];
  a[k] = v;
  if (k === "name" && a._new && !a._slugSet) { a.slug = sSlugOf(v, i); }
  sMark();
  if (k === "name") {
    var card = document.querySelectorAll(".sapp")[i];
    var b = card && card.querySelector(".names b");
    if (b) b.textContent = (SITE.settings.main === a.slug ? "★ " : "") + (v || "جديد");
  }
}
function sAppOpen(i) { SOPEN[i] = !SOPEN[i]; sRenderApps(); }
function sAppMove(i, d) {
  var j = i + d;
  if (j < 0 || j >= SITE.apps.length) return;
  var t = SITE.apps[i]; SITE.apps[i] = SITE.apps[j]; SITE.apps[j] = t;
  var o = SOPEN[i]; SOPEN[i] = SOPEN[j]; SOPEN[j] = o;
  sMark(); sRenderApps();
}
function sAppAdd() {
  var i = SITE.apps.length;
  SITE.apps.push({ slug: sSlugOf("app", -1), name: "", url: "", code: "", logo: "", visible: true, _new: true });
  SOPEN[i] = true;
  sMark(); sRenderApps();
  var cards = document.querySelectorAll(".sapp");
  if (cards[i] && cards[i].scrollIntoView) cards[i].scrollIntoView({ block: "center" });
}
function sAppDel(i) {
  if (!confirm("حذف هذا التطبيق من الموقع؟ لن يعمل رابطه الثابت بعد الحفظ.")) return;
  var a = SITE.apps[i];
  SITE.apps.splice(i, 1);
  if (SITE.settings.main === a.slug) SITE.settings.main = "";
  SOPEN = {};
  sMark(); sRenderApps();
}
function sMain(i) { SITE.settings.main = SITE.apps[i].slug; sMark(); sRenderApps(); }

// a logo is made small here (112 px, a square cut from the middle) so that the page stays light
function sLogo(i, inp) {
  var f = inp.files && inp.files[0];
  if (!f) return;
  if (!/^image\//.test(f.type)) { say("اختر ملف صورة"); return; }
  var fr = new FileReader();
  fr.onload = function () {
    var img = new Image();
    img.onload = function () {
      var n = 112, c = document.createElement("canvas");
      c.width = c.height = n;
      var m = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, n, n);
      var u = c.toDataURL("image/webp", 0.82);
      if (u.indexOf("data:image/webp") !== 0) u = c.toDataURL("image/png");
      if (u.length > 55000) { say("الصورة معقّدة، اختر صورة أبسط"); return; }
      SITE.apps[i].logo = u;
      sMark(); sRenderApps();
    };
    img.onerror = function () { say("تعذّر قراءة الصورة"); };
    img.src = fr.result;
  };
  fr.readAsDataURL(f);
}

// ---- the counts ---------------------------------------------------------------------------------------------------
function sum(a, from) { var t = 0; for (var i = Math.max(0, from || 0); i < a.length; i++) t += a[i]; return t; }

// per app: the downloads of each day, in the order of SST.days
function sSeries() {
  var idx = {}, per = {}, views = [], i;
  SST.days.forEach(function (d, k) { idx[d] = k; views.push(0); });
  SST.rows.forEach(function (r) {
    var k = idx[r.day];
    if (k === undefined) return;
    if (r.kind === "view") { views[k] += r.n; return; }
    if (!per[r.slug]) { per[r.slug] = []; for (i = 0; i < SST.days.length; i++) per[r.slug].push(0); }
    per[r.slug][k] += r.n;
  });
  var all = {};
  SST.totals.forEach(function (t) { if (t.kind === "dl") all[t.slug] = t.n; });
  return { per: per, views: views, all: all };
}
function sCounts(slug) {
  if (!SST || !slug) return null;
  var x = sSeries(), p = x.per[slug] || [], n = SST.days.length;
  return { d1: p.length ? p[n - 1] : 0, d7: sum(p, n - 7), all: x.all[slug] || 0 };
}
function sRegion(c) {
  try { return new Intl.DisplayNames(["ar"], { type: "region" }).of(c) || c; } catch (e) { return c; }
}
function sRenderStats() {
  var e = $("sstats");
  if (!e) return;
  if (!SST) { e.innerHTML = '<div class="card"><b>الإحصاء</b><div class="hint">لا تتوفر الإحصاءات الآن.</div></div>'; return; }
  var x = sSeries(), n = SST.days.length, tot = [], i;
  for (i = 0; i < n; i++) tot.push(0);
  Object.keys(x.per).forEach(function (k) { x.per[k].forEach(function (v, j) { tot[j] += v; }); });
  var mx = Math.max.apply(null, tot.concat([1]));
  var bars = tot.map(function (v, j) { return '<i title="' + SST.days[j] + ': ' + v + '" style="height:' + Math.max(4, Math.round(v / mx * 100)) + '%"></i>'; }).join("");
  var h = '<div class="card"><div class="row" style="justify-content:space-between"><b>الإحصاء</b><button class="btn sm" onclick="sStatsRefresh(true)">تحديث</button></div><div class="hint">ضغطات التحميل في الموقع وعلى رابط التحميل المباشر. الأيام بتوقيت دمشق.</div>' +
    '<div class="stat4"><div><b>' + tot[n - 1] + '</b>تحميلات اليوم</div><div><b>' + sum(tot, n - 7) + '</b>آخر 7 أيام</div><div><b>' + sum(tot) + '</b>آخر 30 يوماً</div><div><b>' + sum(x.views) + '</b>زيارات الصفحة (30 يوماً)</div></div>' +
    (sum(tot) ? '<div class="spark" aria-hidden="true">' + bars + '</div>' : "");
  var rows = SITE.apps.filter(function (a) { return a.slug && (x.per[a.slug] || x.all[a.slug]); });
  if (rows.length) {
    h += '<div class="stt"><div class="stt-h"><span>التطبيق</span><span>اليوم</span><span>7 أيام</span><span>30 يوماً</span><span>الكل</span></div>';
    rows.forEach(function (a) {
      var p = x.per[a.slug] || [];
      h += '<div><span>' + esc(a.name) + '</span><span>' + (p.length ? p[n - 1] : 0) + '</span><span>' + sum(p, n - 7) + '</span><span>' + sum(p) + '</span><span>' + (x.all[a.slug] || 0) + '</span></div>';
    });
    h += '</div>';
  } else {
    h += '<div class="hint" style="margin-top:10px">لا توجد ضغطات بعد. تبدأ العدّ بعد نشر الموقع.</div>';
  }
  if (SST.countries && SST.countries.length) {
    h += '<label>أكثر البلدان تحميلاً (30 يوماً)</label><div class="chips" style="flex-wrap:wrap;overflow:visible">' + SST.countries.map(function (c) { return '<span class="chip">' + esc(sRegion(c.country)) + ' <b>' + c.n + '</b></span>'; }).join("") + '</div>';
  }
  e.innerHTML = h + '</div>';
}

// ---- saving -------------------------------------------------------------------------------------------------------
var SERRS = {
  "bad phone": function (e) { return "رقم واتساب غير صحيح" + (typeof e.at === "number" ? " (الرقم " + (e.at + 1) + ")" : "") + ": اكتبه بالصيغة الدولية بدون + ولا صفر، مثل 905374566687"; },
  "bad url": function (e) {
    var w = typeof e.at === "number" ? "رابط التطبيق رقم " + (e.at + 1) : e.at === "tg" ? "رابط تيليغرام" : e.at === "fb" ? "رابط فيسبوك" : e.at === "announce" ? "رابط الإعلان" : e.at === "banner" ? "رابط البانر" : "الرابط";
    return w + " غير صحيح: يجب أن يبدأ بـ http:// أو https://";
  },
  "no name": function (e) { return "اسم التطبيق رقم " + (e.at + 1) + " فارغ"; },
  "bad slug": function (e) { return "الرابط الثابت للتطبيق رقم " + (e.at + 1) + " غير صالح"; },
  "dup slug": function (e) { return "رابطان ثابتان متشابهان (التطبيق رقم " + (e.at + 1) + ")"; },
  "bad logo": function (e) { return "شعار التطبيق رقم " + (e.at + 1) + " غير صالح، اختر صورة أخرى"; },
  "bad banner": function () { return "صورة البانر غير صالحة، اختر صورة أخرى"; },
  "too big": function () { return "المحتوى كبير جداً، صغّر صورة البانر أو الشعارات أو احذف ما لا تحتاجه"; },
  "too many": function () { return "عدد التطبيقات أكبر من المسموح"; }
};
function sSave() {
  if (SSAVING) return;
  SSAVING = true;
  sBar();
  var body = {
    settings: SITE.settings,
    apps: SITE.apps.map(function (a) { return { slug: a.slug, name: a.name, url: a.url, code: a.code, logo: a.logo, visible: a.visible !== false }; })
  };
  api("/api/admin/site", "PUT", body).then(function (r) {
    SITE = r.doc;
    SITEI.seed = false;
    SDIRTY = false;
    SSAVING = false;
    SOPEN = {};
    rSite();
    say("تم حفظ الموقع");
  }).catch(function (e) {
    SSAVING = false;
    sBar();
    if (e && e.status === 400 && SERRS[e.code]) say(SERRS[e.code](e.data || {}));
    else fail(e);
  });
}
