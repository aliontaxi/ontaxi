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
    css.textContent = "#ontaxi-consent{box-sizing:border-box;position:fixed;z-index:2147483645;left:10px;right:10px;bottom:10px;max-width:540px;margin:auto;background:#fff;color:#172638;border:1px solid #c5cfda;border-radius:10px;padding:13px 14px;font:13px/1.4 system-ui,sans-serif;box-shadow:0 4px 22px #0002;max-height:80vh;max-height:80dvh;overflow:auto}#ontaxi-consent[hidden],#ontaxi-consent [hidden]{display:none!important}#ontaxi-consent h2{font-size:16px;font-weight:700;margin:0 0 4px}#ontaxi-consent p{margin:0 0 8px}#ontaxi-consent label{display:block;margin:7px 0;cursor:pointer;font-weight:600}#ontaxi-consent input{margin:0 7px 0 0;vertical-align:middle}#ontaxi-consent .ontaxi-details{border-top:1px solid #e1e6ec;margin-top:10px;padding-top:10px}#ontaxi-consent .ontaxi-details p{font-size:12px;color:#47576a;margin:3px 0 9px}#ontaxi-consent .ontaxi-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}#ontaxi-consent button{font:inherit;font-weight:600;background:#1a3b67;color:white;border:1px solid #1a3b67;padding:8px 6px;border-radius:6px;cursor:pointer;flex:1 1 auto;min-height:36px}#ontaxi-consent button:focus-visible,#ontaxi-consent-setting:focus-visible{outline:3px solid #d76e56;outline-offset:2px}#ontaxi-consent-setting{font:14px system-ui,sans-serif;background:white;color:#1a3b67;text-decoration:underline;border:0;padding:12px;display:block;margin:0 auto;cursor:pointer;border-radius:4px}";
    document.head.appendChild(css);
    var panel = create("section"); panel.id = "ontaxi-consent";
    panel.setAttribute("role","region"); panel.setAttribute("aria-label","Innstillinger for informasjonskapsler");
    panel.hidden = !!state;
    panel.appendChild(create("h2","Informasjonskapsler"));
    panel.appendChild(create("p","Vi bruker informasjonskapsler til besøksstatistikk og markedsføring, inkludert måling og tilpasning av annonser. Opplysninger deles med analyse- og annonseringspartnere ved samtykke."));
    var details = create("div",null,"ontaxi-details");
    details.id = "ontaxi-consent-details";
    details.hidden = true;
    details.appendChild(create("p","Nødvendige funksjoner virker uten valgfrie informasjonskapsler."));
    function option(label, description) {
      var row = create("label"), box = create("input"); box.type = "checkbox";
      box.autocomplete = "off";
      box.checked = false;
      row.appendChild(box); row.appendChild(document.createTextNode(label));
      details.appendChild(row);
      var info = create("p",description);
      info.id = "ontaxi-consent-"+(label==="Statistikk"?"analytics":"marketing")+"-info";
      box.setAttribute("aria-describedby",info.id);
      details.appendChild(info);
      return box;
    }
    var analytics = option("Statistikk","Google Analytics brukes til å måle besøk og hvordan nettsiden brukes.");
    var marketing = option("Markedsføring","TikTok Pixel brukes til å måle annonser og tilpasse markedsføring.");
    details.appendChild(create("p","Valget lagres i nettleseren i opptil 180 dager. Du kan når som helst endre eller trekke tilbake samtykket via innstillingene nederst på nettsiden."));
    var actions = create("div",null,"ontaxi-actions");
    function action(label, handler) {
      var button=create("button",label);button.type="button";button.addEventListener("click",handler);actions.appendChild(button);return button;
    }
    function set(a,m) {
      var had = state; state = {analytics:a,marketing:m,time:Date.now()};
      try { localStorage.setItem(key,JSON.stringify(state)); } catch (_) {}
      deleteCookies(a,m);
      panel.hidden=true;
      if (had && ((had.analytics && !a)||(had.marketing && !m))) { apply(); location.reload(); return; }
      apply();
    }
    function resetChoices() {
      analytics.checked = !!(state && state.analytics);
      marketing.checked = !!(state && state.marketing);
    }
    function showDetails(open) {
      details.hidden = !open;
      more.textContent = open ? "Vis mindre" : "Mer informasjon";
      more.setAttribute("aria-expanded",String(open));
    }
    var save = create("button","Lagre valg");
    save.type = "button";
    save.addEventListener("click",function(){set(analytics.checked,marketing.checked);});
    details.appendChild(save);
    panel.appendChild(details);
    action("Avvis alle",function(){set(false,false);});
    var more = action("Mer informasjon",function(){
      if (details.hidden) { resetChoices(); showDetails(true); analytics.focus(); }
      else showDetails(false);
    });
    more.setAttribute("aria-controls",details.id);
    more.setAttribute("aria-expanded","false");
    action("Godta alle",function(){set(true,true);});
    panel.appendChild(actions);
    var settings = create("button","Innstillinger for informasjonskapsler");settings.type="button";settings.id="ontaxi-consent-setting";
    settings.addEventListener("click",function(){
      resetChoices();panel.hidden=false;showDetails(true);analytics.focus();
    });
    document.body.appendChild(settings); document.body.appendChild(panel);
  }
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",render,{once:true}); else render();
})();

