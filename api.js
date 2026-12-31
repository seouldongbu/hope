/* 서버 통신. API_URL 이 비어 있고 내 컴퓨터(localhost)에서 열었으면 미리보기 서버를 씁니다 */
(function () {
  const url = ((window.LISTEN_CONFIG || {}).API_URL || '').trim();
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let preview = null;
  function loadPreview() {
    return preview || (preview = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = '/__preview.js'; s.onload = ok; s.onerror = () => no(new Error('미리보기를 열 수 없습니다.'));
      document.head.appendChild(s);
    }));
  }
  window.api = async function (body, opt) {
    let r;
    if (!url) {
      if (!local) throw new Error('아직 서버가 연결되지 않았습니다. 관리자에게 알려 주세요.');
      await loadPreview();
      if (window.__offline) throw new Error('인터넷 연결을 확인해 주세요.');
      r = window.__previewCall(body);
    } else {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 30000);
      try {
        const res = await fetch(url, { method: 'POST', body: JSON.stringify(body), signal: c.signal, keepalive: !!(opt && opt.keepalive) });
        r = await res.json();
      } catch (e) { throw new Error('인터넷 연결을 확인해 주세요.'); }
      finally { clearTimeout(t); }
    }
    if (!r.ok) { const e = new Error(r.error || '오류가 났습니다.'); e.server = true; throw e; }
    return r;
  };
})();
