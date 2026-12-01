/* Juan to Thai — Global Search: Dictionary/Phrasebook + Translation History + Favorites */
(function(){
  var timer = null;

  function esc2(s){
    var d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }
  function tl(k, fb){ try{ if(typeof TL === "function") return TL(k); }catch(_){} return fb; }
  function loose(s){
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\u0E00-\u0E7F]/g, "");
  }
  function phraseMatches(p, q){
    return ["en", "tl", "th", "ph"].some(function(k){ return loose(p[k]).indexOf(q) !== -1; });
  }
  function playPhrase(p){
    try{
      if(p.th && typeof speak === "function") speak(p.th, 1.0, "th-TH");
      else if(typeof speak === "function") speak(p.en || p.tl || "", 1.0, "en-US");
    }catch(_){ }
  }
  function openPhrase(){
    try{ if(typeof goToView === "function") goToView("phrasebook"); }catch(_){ }
  }
  function openHistory(h){
    try{
      if(typeof goToView === "function") goToView("translate");
      var inp = document.getElementById("srcInput");
      if(inp){ inp.value = h.src || ""; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      if(typeof doTranslate === "function") setTimeout(function(){ try{ doTranslate(); }catch(_){} }, 250);
    }catch(_){ }
  }
  function playHist(h){
    try{
      if(typeof speak !== "function") return;
      var lg = h.outLang === "th_TH" ? "th-TH" : (h.outLang === "tl_PH" ? "fil-PH" : "en-US");
      speak(h.out, 1.0, lg);
    }catch(_){ }
  }
  function row(opts){
    return '<div class="gs-item">' +
      '<div class="gs-main" data-open="1">' +
        '<div class="gs-out' + (opts.thai ? " thai-font" : "") + '">' + opts.title + '</div>' +
        '<div class="gs-sub">' + opts.sub + '</div>' +
      '</div>' +
      '<button class="icon-btn" data-gsplay="1" aria-label="Play audio" title="Play">' +
        (typeof uiIcon === "function" ? uiIcon("ic_speaker") : "") + '</button>' +
    '</div>';
  }
  function group(label, items){
    if(!items.length) return "";
    return '<div class="gs-group"><div class="gs-group-label">' + esc2(label) + '</div>' +
      items.map(function(i){ return typeof i === "string" ? i : i.html; }).join("") + '</div>';
  }
  function run(qRaw){
    var box = document.getElementById("globalSearchResults");
    if(!box) return;
    var q = loose(qRaw);
    if(q.length < 2){ box.innerHTML = ""; return; }
    var entries = [];
    var html = [];
    try{
      if(typeof allPhrases === "function"){
        var hits = allPhrases().filter(function(p){ return phraseMatches(p, q); }).slice(0, 10);
        if(hits.length){
          html.push(group(tl("gsPhrases", "Phrasebook & Dictionary"), hits.map(function(p){
            entries.push({ play: function(){ playPhrase(p); }, open: openPhrase });
            return row({
              thai: !!p.th,
              title: esc2(p.th || p.en || ""),
              sub: esc2([p.tl, p.en, p.ph].filter(Boolean).join(" · "))
            });
          })));
        }
      }
    }catch(_){ }
    try{
      if(typeof history !== "undefined" && Array.isArray(history)){
        var hHits = history.filter(function(h){ return loose(h.src).indexOf(q) !== -1 || loose(h.out).indexOf(q) !== -1; });
        var pinned = hHits.filter(function(h){ return h.pinned; }).slice(0, 6);
        var recent = hHits.filter(function(h){ return !h.pinned; }).slice(0, 6);
        if(pinned.length) html.push(group(tl("gsFaves", "Favorites"), pinned.map(function(h){
          entries.push({ play: function(){ playHist(h); }, open: function(){ openHistory(h); } });
          return row({
            thai: h.outLang === "th_TH",
            title: esc2(h.out),
            sub: esc2(h.src) + (h.roman ? " · " + esc2(h.roman) : "")
          });
        })));
        if(recent.length) html.push(group(tl("gsHistory", "Translation history"), recent.map(function(h){
          entries.push({ play: function(){ playHist(h); }, open: function(){ openHistory(h); } });
          return row({
            thai: h.outLang === "th_TH",
            title: esc2(h.out),
            sub: esc2(h.src) + (h.roman ? " · " + esc2(h.roman) : "")
          });
        })));
      }
    }catch(_){ }
    html = html.filter(Boolean).join("");
    if(!html){
      box.innerHTML = '<p class="muted" style="text-align:center;padding:10px">' + esc2(tl("searchNone", "Walang tugma.")) + '</p>';
      return;
    }
    box.innerHTML = html;
    var els = box.querySelectorAll(".gs-item");
    for(var i = 0; i < els.length && i < entries.length; i++){
      els[i].__gsEntry = entries[i];
    }
  }
  function wire(){
    var inp = document.getElementById("globalSearchInput");
    var box = document.getElementById("globalSearchResults");
    if(!inp || !box) return;
    inp.addEventListener("input", function(){
      clearTimeout(timer);
      timer = setTimeout(function(){ run(inp.value); }, 180);
    });
    box.addEventListener("click", function(e){
      var item = e.target.closest(".gs-item");
      if(!item || !item.__gsEntry) return;
      if(e.target.closest("[data-gsplay]")){
        e.stopPropagation();
        item.__gsEntry.play();
        return;
      }
      if(e.target.closest("[data-open]")){
        item.__gsEntry.open();
      }
    });
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
})();
