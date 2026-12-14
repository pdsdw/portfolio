/* 포트폴리오 접속 통계 (GA4: 포트폴리오 속성)
   - 처음 한 번 주소 뒤에 ?me=1 을 붙여 접속한 브라우저는 이후 집계에서 제외됩니다.
   - 다시 집계하려면 ?me=0 으로 접속하세요. */
(function () {
  var ID = 'G-ZXT355JVYW';
  var KEY = 'pf_me';
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('me') === '1') localStorage.setItem(KEY, '1');
    else if (q.get('me') === '0') localStorage.removeItem(KEY);
    if (localStorage.getItem(KEY) === '1') {
      window['ga-disable-' + ID] = true;
      return;
    }
  } catch (e) {}
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', ID);
})();
