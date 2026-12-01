/* Juan to Thai — URL handlers: PWA app shortcuts (?view=) and share target (?shared_text=) */
(function(){
  var pending = null;

  function apply(){
    if(!pending) return;
    try{
      var sp = pending;
      var view = sp.get("view");
      var shared = sp.get("shared_text") || sp.get("text") || sp.get("title");
      if(view && typeof goToView === "function" && document.getElementById("view-" + view)){
        goToView(view);
      }
      if(shared && String(shared).trim()){
        var t = String(shared).trim().slice(0, 500);
        if(typeof goToView === "function") goToView("translate");
        var inp = document.getElementById("srcInput");
        if(inp){ inp.value = t; inp.dispatchEvent(new Event("input", { bubbles: true })); }
        var src = document.getElementById("srcLang");
        if(src && src.querySelector('option[value="auto"]')) src.value = "auto";
        if(typeof updateLangBadges === "function") updateLangBadges();
        if(typeof doTranslate === "function") setTimeout(function(){ try{ doTranslate(); }catch(_){} }, 350);
      }
      if(view || shared) window.history.replaceState(null, "", location.pathname);
      pending = null;
    }catch(_){ pending = null; }
  }
  function welcomeUp(){
    try{
      var w = document.getElementById("welcomeScreen");
      return !!(w && w.classList.contains("show"));
    }catch(_){ return false; }
  }
  function whenReady(tries){
    if(!pending) return;
    if(!welcomeUp()){ apply(); return; }
    if(tries > 60){ pending = null; return; }
    setTimeout(function(){ whenReady(tries + 1); }, 300);
  }
  function init(){
    try{
      var sp = new URLSearchParams(window.location.search);
      if(sp.get("view") || sp.get("shared_text") || sp.get("text") || sp.get("title")){
        pending = sp;
        whenReady(0);
      }
    }catch(_){ }
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", function(){ setTimeout(init, 300); });
  else setTimeout(init, 300);
})();
