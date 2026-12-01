/* Juan to Thai — Offline TTS audio cache via Cache Storage API (tts-audio-v1) */
(function(){
  var CACHE_NAME = "tts-audio-v1";
  function supported(){ return typeof caches !== "undefined"; }
  function reqUrl(text, voiceId){
    return API_PROXY_URL + "/tts?voice=" + encodeURIComponent(voiceId || "default") + "&t=" + encodeURIComponent(text);
  }
  async function get(text, voiceId){
    try{
      if(!supported()) return null;
      var c = await caches.open(CACHE_NAME);
      var hit = await c.match(reqUrl(text, voiceId));
      return hit ? await hit.blob() : null;
    }catch(_){ return null; }
  }
  async function put(text, voiceId, blob){
    try{
      if(!supported() || !blob) return;
      var c = await caches.open(CACHE_NAME);
      await c.put(reqUrl(text, voiceId), new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }));
    }catch(_){ }
  }
  window.jttTtsCache = { get: get, put: put };
})();
