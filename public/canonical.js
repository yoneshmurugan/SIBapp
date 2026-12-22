(function () {
  try {
    var host = window.location.hostname;
    var pathname = window.location.pathname;
    var domain = "https://senguntharinbusiness.com";
    if (host.indexOf("senguntharinbusiness.in") !== -1) {
      domain = "https://senguntharinbusiness.in";
    }
    var canonicalLink = document.getElementById("canonical-url");
    if (canonicalLink) {
      canonicalLink.setAttribute("href", domain + pathname);
    }
    var ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute("content", domain + pathname);
    }
    var twitterUrl = document.querySelector('meta[name="twitter:url"]');
    if (twitterUrl) {
      twitterUrl.setAttribute("content", domain + pathname);
    }
  } catch (e) {
    // Fallback gracefully to default static metadata
  }
})();
