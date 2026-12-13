if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('assets/sw.js').catch(function () {});
  });
}
