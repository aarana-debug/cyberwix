(function () {
  if (localStorage.getItem('cw_cookie_consent')) return;

  const banner = document.createElement('div');
  banner.id = 'cw-cookie-banner';
  banner.innerHTML = `
    <div class="cw-cookie-inner">
      <div class="cw-cookie-text">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D42B2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:1px"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span>We use cookies and third-party tools (Meta Pixel, Google Fonts) to improve your experience and measure ad performance. See our <a href="/privacy.html">Privacy Policy</a> for details.</span>
      </div>
      <div class="cw-cookie-actions">
        <button id="cw-cookie-decline">Decline</button>
        <button id="cw-cookie-accept">Accept All</button>
      </div>
    </div>
  `;

  const style = document.createElement('style');
  style.textContent = `
    #cw-cookie-banner {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 9999;
      background: rgba(17,17,17,0.97);
      border-top: 1px solid rgba(255,255,255,0.1);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      padding: 16px 24px;
      transform: translateY(100%);
      transition: transform 0.4s cubic-bezier(0.22,1,0.36,1);
      box-shadow: 0 -4px 40px rgba(0,0,0,0.5);
    }
    #cw-cookie-banner.cw-visible { transform: translateY(0); }
    .cw-cookie-inner {
      max-width: 1100px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      flex-wrap: wrap;
    }
    .cw-cookie-text {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.85rem;
      color: #999;
      line-height: 1.6;
      flex: 1;
      min-width: 260px;
    }
    .cw-cookie-text a { color: #ff5252; text-decoration: underline; }
    .cw-cookie-text a:hover { color: #D42B2B; }
    .cw-cookie-actions {
      display: flex;
      gap: 10px;
      flex-shrink: 0;
    }
    #cw-cookie-decline {
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.85rem;
      font-weight: 600;
      padding: 9px 20px;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.12);
      background: transparent;
      color: #888;
      cursor: pointer;
      transition: all 0.2s;
    }
    #cw-cookie-decline:hover { border-color: rgba(255,255,255,0.25); color: #ccc; }
    #cw-cookie-accept {
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.85rem;
      font-weight: 700;
      padding: 9px 22px;
      border-radius: 8px;
      border: none;
      background: #D42B2B;
      color: #fff;
      cursor: pointer;
      transition: all 0.2s;
    }
    #cw-cookie-accept:hover { background: #b52020; box-shadow: 0 4px 20px rgba(212,43,43,0.35); }
    @media (max-width: 600px) {
      .cw-cookie-inner { flex-direction: column; gap: 14px; }
      .cw-cookie-actions { width: 100%; }
      #cw-cookie-decline, #cw-cookie-accept { flex: 1; text-align: center; }
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(banner);

  requestAnimationFrame(() => {
    setTimeout(() => banner.classList.add('cw-visible'), 600);
  });

  function dismiss(choice) {
    localStorage.setItem('cw_cookie_consent', choice);
    banner.style.transform = 'translateY(100%)';
    setTimeout(() => banner.remove(), 420);
  }

  document.getElementById('cw-cookie-accept').addEventListener('click', () => dismiss('accepted'));
  document.getElementById('cw-cookie-decline').addEventListener('click', () => dismiss('declined'));
})();
