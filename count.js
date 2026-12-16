// Starts Cloudflare Web Analytics, which counts visits for Revnu OS. Pages ask for /count.js and Vercel sends this file
// to every visitor except the office, which gets an empty file instead (OFFICE_IPS in build.mjs).
(function () {
  var s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', '{"token": "78e46f847b9240b88059ce792b2f29e1"}');
  document.head.appendChild(s);
})();
