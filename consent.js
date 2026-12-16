/* OnTaxi: consent-based Google Tag Manager loading. No advertising or
 * analytics tags load until the respective category is explicitly enabled. */
(function () {
  "use strict";
  var key = "ontaxi-consent-v1";
  var duration = 180 * 24 * 60 * 60 * 1000;
  var state = null;
  var loaded = false;
  var sentAnalytics = false;
  var sentMarketing = false;
  var dataLayer = window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied",
    ad_personalization: "denied", analytics_storage: "denied"
  });
  try {
    var saved = JSON.parse(localStorage.getItem(key) || "null");
    if (saved && typeof saved.analytics === "boolean" &&
        typeof saved.marketing === "boolean" && Number.isFinite(saved.time) &&
        Date.now() - saved.time >= 0 && Date.now() - saved.time < duration) state = saved;
  } catch (_) {}
  function apply() {
    if (!state) return;
    var a = state.analytics ? "granted" : "denied";
    var m = state.marketing ? "granted" : "denied";
    gtag("consent", "update", {
      analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m
    });
    if (!state.analytics && !state.marketing) return;
    if (!loaded) {
      loaded = true;
      dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      var s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtm.js?id=GTM-KFRQP29F";
      document.head.appendChild(s);
    }
    if (state.analytics && !sentAnalytics) {
      sentAnalytics = true;
      dataLayer.push({event: "ontaxi_analytics_consent"});
    }
    if (state.marketing && !sentMarketing) {
      sentMarketing = true;
      dataLayer.push({event: "ontaxi_marketing_consent"});
    }
  }
  apply();
  function deleteCookies(analytics, marketing) {
    var domains = ["", "; Domain=" + location.hostname, "; Domain=.ontaxi.no"];
    document.cookie.split(";").forEach(function (part) {
      var name = part.trim().split("=")[0];
      if ((!analytics && /^(_ga($|_)|_gid$|_gat($|_))/.test(name)) ||
          (!marketing && /^(_ttp$|_tt_|ttcsid|ttclid|_gcl_)/.test(name))) {
        domains.forEach(function (d) {
          document.cookie = name + "=; Max-Age=0; Path=/" + d + "; SameSite=Lax";
        });
      }
    });
  }
  function create(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function render() {
    var css = create("style");
    css.textContent = "#ontaxi-consent{position:fixed;z-index:2147483645;left:12px;right:12px;bottom:12px;max-width:600px;margin:auto;background:#fff;color:#172638;border:1px solid #aab8c9;border-radius:12px;padding:18px;font:15px/1.45 system-ui,sans-serif;box-shadow:0 6px 30px #0003;max-height:80vh;overflow:auto}#ontaxi-consent[hidden]{display:none!important}#ontaxi-consent h2{font-size:18px;font-weight:700;margin:0 0 8px}#ontaxi-consent p{margin:0 0 12px}#ontaxi-consent label{display:block;margin:8px 0;cursor:pointer}#ontaxi-consent input{margin-right:8px;vertical-align:middle}#ontaxi-consent .ontaxi-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#ontaxi-consent button{font:inherit;font-weight:600;background:#1a3b67;color:white;border:1px solid #1a3b67;padding:9px 12px;border-radius:6px;cursor:pointer;flex:1 1 130px}#ontaxi-consent button:focus-visible,#ontaxi-consent-setting:focus-visible{outline:3px solid #d76e56;outline-offset:2px}#ontaxi-consent-setting{font:14px system-ui,sans-serif;background:white;color:#1a3b67;text-decoration:underline;border:0;padding:12px;display:block;margin:0 auto;cursor:pointer;border-radius:4px}";
    document.head.appendChild(css);
    var panel = create("section"); panel.id = "ontaxi-consent";
    panel.setAttribute("role","region"); panel.setAttribute("aria-label","Innstillinger for informasjonskapsler");
    panel.hidden = !!state;
    panel.appendChild(create("h2","Informasjonskapsler"));
    panel.appendChild(create("p","Du kan velge om OnTaxi får bruke Google Analytics til besøksstatistikk og TikTok Pixel til markedsføring. Nødvendige funksjoner på nettsiden virker også uten disse."));
    function option(label) {
      var row = create("label"), box = create("input"); box.type = "checkbox";
      row.appendChild(box); row.appendChild(document.createTextNode(label)); panel.appendChild(row); return box;
    }
    var analytics = option("Statistikk (Google Analytics)");
    var marketing = option("Markedsføring (TikTok Pixel)");
    function set(a,m) {
      var had = state; state = {analytics:a,marketing:m,time:Date.now()};
      try { localStorage.setItem(key,JSON.stringify(state)); } catch (_) {}
      deleteCookies(a,m);
      panel.hidden=true;
      if (had && ((had.analytics && !a)||(had.marketing && !m))) { apply(); location.reload(); return; }
      apply();
    }
    var actions = create("div",null,"ontaxi-actions");
    [["Avvis alle",function(){set(false,false);}],["Lagre valg",function(){set(analytics.checked,marketing.checked);}],["Godta alle",function(){set(true,true);}]].forEach(function(pair){
      var button=create("button",pair[0]);button.type="button";button.addEventListener("click",pair[1]);actions.appendChild(button);
    });
    panel.appendChild(actions);
    var settings = create("button","Innstillinger for informasjonskapsler");settings.type="button";settings.id="ontaxi-consent-setting";
    settings.addEventListener("click",function(){
      analytics.checked=!!(state&&state.analytics);marketing.checked=!!(state&&state.marketing);panel.hidden=false;
      analytics.focus();
    });
    document.body.appendChild(settings); document.body.appendChild(panel);
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",render,{once:true}); else render();
})();
