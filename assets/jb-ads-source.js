/* Juan Buddy slideshow ads — para sa Juan to Thai.
   Gilid (kaliwa at kanan) sa malapad na screen, baba sa phone/tablet. */
(function () {
  "use strict";
  if (window.__jbAds) return;
  window.__jbAds = true;

  /* ===== PWEDE MONG PALITAN ===== */
  var BADGE = "Coming Soon · เร็ว ๆ นี้";              // nakalagay sa bawat slide
  var SECONDS = 4;                                       // tagal ng bawat slide

  var IMG = {
  "manila": "./images/manila.png",
  "banaue": "./images/banaue.png",
  "bangkok": "./images/bangkok.png",
  "boracay": "./images/boracay.png",
  "sakura": "./images/sakura.png",
  "logo": "./images/logo.png",
  "egg": "./images/egg.png",
  "chai": "./images/chai.png",
  "bantay": "./images/bantay.png",
  "padthai": "./images/padthai.png",
  "mango": "./images/mango.png"
};

  /* Bawat text: ["English", "ไทย"] */
  var SLIDES = [
    { bg: "manila", art: ["logo"],
      title: ["Got a buddy yet?", "มีบัดดี้หรือยัง?"],
      text: ["A cozy 16-bit pet game", "เกมเลี้ยงสัตว์ 16 บิตสุดอบอุ่น"] },
    { bg: "banaue", art: ["egg"],
      title: ["Hatch your egg!", "ฟักไข่ของคุณ!"],
      text: ["A random buddy pops out", "ลุ้นรับบัดดี้แบบสุ่ม"] },
    { bg: "bangkok", art: ["chai"],
      title: ["Meet Chai!", "พบกับน้องชัย!"],
      text: ["A buddy from Thailand", "บัดดี้จากประเทศไทย"] },
    { bg: "boracay", art: ["padthai", "mango"],
      title: ["Feed your buddy", "ให้อาหารบัดดี้"],
      text: ["Pad Thai, mango sticky rice & more", "ผัดไทย ข้าวเหนียวมะม่วง และอื่น ๆ"] },
    { bg: "sakura", art: ["bantay"],
      title: ["Don't neglect it!", "อย่าลืมดูแลนะ!"],
      text: ["A neglected buddy can pass away", "ถ้าไม่ดูแล บัดดี้อาจจากไปได้"] }
  ];

  /* Lapad kung saan kasya ang side banners nang hindi natatakpan ang app (760px ang gitna) */
  var WIDE = "(min-width:1160px) and (min-height:540px)";
  var KEY = "jb_ads_closed";

  function closed() { try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  if (closed()) return;

  var CSS = [
    ":host{display:block;font-family:Inter,'Noto Sans Thai',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
    "*{box-sizing:border-box;margin:0;padding:0}",
    ".box{position:relative;overflow:hidden;border-radius:16px;border:3px solid #f6b63f;background:#2a1c2e;box-shadow:0 6px 20px rgba(0,0,0,.22)}",
    ".slide{position:absolute;inset:0;display:flex;color:#fff;opacity:0;visibility:hidden;transition:opacity .6s,visibility .6s}",
    ".slide.on{opacity:1;visibility:visible}",
    ".pic{position:relative;background-size:cover;background-position:center;display:flex;align-items:flex-end;justify-content:center;gap:4px;image-rendering:pixelated}",
    ".pic img{display:block;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 4px 3px rgba(0,0,0,.45))}",
    ".slide.on .pic img{animation:bob 1.6s ease-in-out infinite}",
    "@keyframes bob{50%{transform:translateY(-6px)}}",
    ".pic img.logo{image-rendering:auto}",
    ".copy{display:flex;flex-direction:column;justify-content:center;min-width:0}",
    ".title{font-weight:800;color:#ffe9a8;line-height:1.2}",
    ".text{line-height:1.35;color:#f4e9f4}",
    ".th{font-family:'Noto Sans Thai',sans-serif;line-height:1.5}",
    ".btn{display:inline-block;background:#f6b63f;color:#2a1c2e;font-weight:800;border-radius:999px;white-space:nowrap}",
    ".tag{position:absolute;left:6px;top:6px;z-index:2;font-size:9px;font-weight:800;letter-spacing:.6px;color:#fff;background:rgba(0,0,0,.6);border-radius:4px;padding:2px 5px;pointer-events:none}",
    ".x{position:absolute;right:4px;top:4px;z-index:3;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;font-size:16px;line-height:26px;cursor:pointer}",
    ".dots{position:absolute;z-index:2;display:flex;gap:2px}",
    ".dot{width:14px;height:14px;border:0;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center}",
    ".dot::after{content:'';width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.4)}",
    ".dot.on::after{background:#ffe9a8}",
    "button:focus-visible{outline:3px solid #5fd0ff;outline-offset:-3px}",
    /* gilid */
    ".side{width:176px;height:420px}",
    ".side .slide{flex-direction:column}",
    ".side .pic{height:190px;flex:none;padding-bottom:12px}",
    ".side .pic img{width:112px;height:130px}",
    ".side .pic img.logo{width:156px;height:100px;align-self:center}",
    ".side .pic img.food{width:74px;height:74px}",
    ".side .copy{flex:1;align-items:center;text-align:center;padding:6px 8px 22px;gap:7px}",
    ".side .title{font-size:15px}",
    ".side .title .th{font-size:14px}",
    ".side .text{font-size:11px}",
    ".side .btn{font-size:12px;padding:6px 14px}",
    ".side .dots{left:0;right:0;bottom:6px;justify-content:center}",
    /* baba */
    ".bottom{width:100%;height:178px}",
    ".bottom .pic{width:32%;max-width:220px;flex:none;padding-bottom:8px;align-items:center;padding-top:8px}",
    ".bottom .pic img{width:80px;height:92px}",
    ".bottom .pic img.logo{width:92%;height:76px}",
    ".bottom .pic img.food{width:44%;height:56px}",
    ".bottom .copy{flex:1;align-items:flex-start;padding:8px 30px 18px 10px;gap:4px}",
    ".bottom .title{font-size:14px}",
    ".bottom .title .th{font-size:13px}",
    ".bottom .text{font-size:11px}",
    ".bottom .btn{font-size:11.5px;padding:4px 12px}",
    ".bottom .dots{right:8px;bottom:5px}",
    "@media (prefers-reduced-motion:reduce){.slide{transition:none}.slide.on .pic img{animation:none}}"
  ].join("");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /* English sa taas, Thai sa baba */
  function pair(cls, words) {
    var n = el("div", cls);
    n.appendChild(el("div", "", words[0]));
    var th = el("div", "th", words[1]);
    th.lang = "th";
    n.appendChild(th);
    return n;
  }

  var hosts = [];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function banner(kind, start) {
    var host = el("aside");
    host.setAttribute("aria-label", "Ad: Juan Buddy");
    var root = host.attachShadow({ mode: "open" });
    root.appendChild(el("style", "", CSS));
    var box = el("div", "box " + kind);
    root.appendChild(box);
    box.appendChild(el("span", "tag", "AD"));

    var x = el("button", "x", "×");
    x.type = "button";
    x.setAttribute("aria-label", "Close ad");
    x.onclick = function () {
      try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
      hosts.forEach(function (h) { h.remove(); });
      timers.forEach(clearInterval);
    };
    box.appendChild(x);

    var dots = el("div", "dots");
    var items = SLIDES.map(function (s, i) {
      var a = el("div", "slide");
      var pic = el("div", "pic");
      pic.style.backgroundImage = "url(" + IMG[s.bg] + ")";
      s.art.forEach(function (name) {
        var im = el("img", name === "logo" ? "logo" : (s.art.length > 1 ? "food" : ""));
        im.src = IMG[name]; im.alt = name === "logo" ? "Juan Buddy" : "";
        pic.appendChild(im);
      });
      var copy = el("div", "copy");
      copy.appendChild(pair("title", s.title));
      copy.appendChild(pair("text", s.text));
      copy.appendChild(el("span", "btn", BADGE));
      a.appendChild(pic); a.appendChild(copy);
      box.appendChild(a);
      var d = el("button", "dot");
      d.type = "button";
      d.setAttribute("aria-label", "Slide " + (i + 1));
      d.onclick = function () { show(i); };
      dots.appendChild(d);
      return a;
    });
    box.appendChild(dots);

    var cur = 0, paused = false;
    function show(i) {
      cur = (i + items.length) % items.length;
      items.forEach(function (a, k) {
        a.classList.toggle("on", k === cur);
        dots.children[k].classList.toggle("on", k === cur);
      });
    }
    show(start);

    box.addEventListener("mouseenter", function () { paused = true; });
    box.addEventListener("mouseleave", function () { paused = false; });
    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });

    if (!reduce) timers.push(setInterval(function () {
      if (!paused && !document.hidden) show(cur + 1);
    }, SECONDS * 1000));

    hosts.push(host);
    return host;
  }

  var timers = [];

  function init() {
    var mq = window.matchMedia(WIDE);
    var left = banner("side", 0), right = banner("side", 2), bottom = banner("bottom", 0);
    var main = document.querySelector("main") || document.body;

    /* z-index 30: nasa ilalim ng header (40), bottom nav (50) at mga popup (100+) */
    [left, right].forEach(function (h) {
      h.style.cssText = "position:fixed;top:calc(50% - 210px);z-index:30;";
    });
    left.style.left = "calc(50% - 380px - 192px)";
    right.style.right = "calc(50% - 380px - 192px)";
    bottom.style.cssText = "margin:16px 0 4px;";

    function place() {
      if (closed()) return;
      if (mq.matches) {
        bottom.remove();
        document.body.appendChild(left);
        document.body.appendChild(right);
      } else {
        left.remove(); right.remove();
        main.appendChild(bottom);
      }
    }
    place();
    if (mq.addEventListener) mq.addEventListener("change", place); else mq.addListener(place);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
