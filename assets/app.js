(function () {
  var G = window.GAMES || {};
  var app = document.getElementById('app');
  var lbar = document.getElementById('lbar');
  var sel = document.getElementById('sel');
  var tabs = [].slice.call(document.querySelectorAll('.tab'));
  var tabIndex = { codes: 0, games: 1, guides: 2, about: 3 };
  var TABS = ['codes', 'games', 'guides', 'about'];
  var state = { tab: 'codes', filter: 'all', q: '' };

  var LV = { A: '官方公布 · 窗口内', B: '多方标注 · 未官方确认', C: '待验证 · 可试不可保' };
  var ids = Object.keys(G);
  var total = ids.reduce(function (s, id) { return s + G[id].codes.length; }, 0);
  var aCount = ids.reduce(function (s, id) {
    return s + G[id].codes.filter(function (c) { return c[3] === 'A'; }).length;
  }, 0);

  function toast(msg) {
    var t = document.getElementById('tst');
    if (!t) { t = document.createElement('div'); t.id = 'tst'; document.body.appendChild(t); }
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom,0px));transform:translateX(-50%) translateY(6px);' +
      'background:rgba(24,30,41,.96);border:1px solid rgba(216,181,89,.28);color:#f0e4c6;font-size:12px;' +
      'padding:9px 14px;border-radius:999px;z-index:400;opacity:0;transition:.22s;pointer-events:none';
    requestAnimationFrame(function () { t.style.opacity = '1'; t.style.transform = 'translateX(-50%) translateY(0)'; });
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.style.opacity = '0'; }, 1400);
  }

  function copy(code) {
    var ok = function () { toast('已复制 ' + code); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(ok, fb);
    } else fb();
    function fb() {
      var ta = document.createElement('textarea');
      ta.value = code; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { toast('复制失败，请长按选择'); }
      document.body.removeChild(ta);
    }
  }

  /* ---------- 路由 ---------- */
  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var m = h.match(/^game\/(.+)$/);
    if (m && G[m[1]]) { renderGame(m[1]); setTab('games', false); return; }
    var t = TABS.indexOf(h) > -1 ? h : 'codes';
    state.tab = t;
    if (t === 'codes') renderCodes();
    else if (t === 'games') renderGames();
    else if (t === 'guides') renderGuides();
    else renderAbout();
    setTab(t, false);
  }

  function setTab(name, jump) {
    tabs.forEach(function (b) {
      var on = b.dataset.tab === name;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    sel.style.transform = 'translateX(' + (tabIndex[name] * 100) + '%)';
  }

  function mount(html) {
    app.innerHTML = html;
    app.firstElementChild && app.firstElementChild.classList.add('view-enter');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------- 兑换码 ---------- */
  function renderCodes() {
    var chips = ['<button class="chip' + (state.filter === 'all' ? ' on' : '') + '" data-f="all">全部 ' + total + '</button>'];
    ids.forEach(function (id) {
      chips.push('<button class="chip' + (state.filter === id ? ' on' : '') + '" data-f="' + id + '">' + G[id].name + ' ' + G[id].codes.length + '</button>');
    });
    mount(
      '<section class="view">' +
      '<div class="hero"><p class="k">UPDATED 2026-12-13 14:50 · UTC+8</p>' +
      '<h1>兑换码<span>7 TITLES · 50 CODES</span></h1>' +
      '<p>每条码写清 <b>奖励、有效期、出处</b>，过期单独归档；不确定的标 C，不写“百分百有效”。</p></div>' +
      '<div class="stats">' +
      '<div><b>7<i>款</i></b><span>在库游戏</span></div>' +
      '<div><b>' + total + '<i>枚</i></b><span>在库码</span></div>' +
      '<div><b>' + aCount + '<i>枚</i></b><span>A 级确认</span></div>' +
      '<div><b>6<i>枚</i></b><span>今晚 0 点止</span></div>' +
      '</div>' +
      '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input id="q" type="search" placeholder="搜游戏或兑换码…" value="' + state.q.replace(/"/g, '&quot;') + '" aria-label="搜索"></div>' +
      '<div class="chips" id="chips">' + chips.join('') + '</div>' +
      '<div class="codes" id="list"></div>' +
      '<p class="empty" id="empty" hidden>没有匹配的码，换个关键词。</p>' +
      '<div class="note"><p><b>怎么用：</b>点任意一条即复制。安卓/iOS 都建议直接粘贴，别手打——大小写和空格错一个就废。</p></div>' +
      '</section>'
    );
    paintRows();
  }

  function paintRows() {
    var list = document.getElementById('list');
    if (!list) return;
    var q = state.q.trim().toLowerCase(), f = state.filter, html = [], n = 0;
    ids.forEach(function (id) {
      if (f !== 'all' && f !== id) return;
      G[id].codes.forEach(function (c) {
        var hay = (G[id].name + ' ' + c[0] + ' ' + c[1] + ' ' + c[2]).toLowerCase();
        if (q && hay.indexOf(q) < 0) return;
        n++;
        html.push('<button class="row" data-copy="' + c[0] + '">' +
          '<span class="g">' + G[id].name + '</span>' +
          '<span class="lvl lvl-' + c[3].toLowerCase() + '">' + c[3] + '</span>' +
          '<span class="c">' + c[0] + '</span>' +
          '<span class="r">' + c[1] + '</span>' +
          '<span class="d">有效期 ' + c[2] + '</span></button>');
      });
    });
    list.innerHTML = html.join('');
    var empty = document.getElementById('empty');
    if (empty) empty.hidden = n > 0;
  }

  /* ---------- 游戏库 ---------- */
  function renderGames() {
    var cards = ids.map(function (id) {
      var g = G[id], a = g.codes.filter(function (c) { return c[3] === 'A'; }).length;
      return '<button class="gcard" data-go="#/game/' + id + '">' +
        '<span class="mk">' + g.name.slice(0, 1) + '</span>' +
        '<h3>' + g.name + '</h3><div class="en">' + g.en + '</div>' +
        '<div class="meta"><b>' + g.codes.length + '</b> 枚在库 · ' + a + ' 枚 A 级</div>' +
        '<div class="ver">' + g.version + '</div></button>';
    }).join('');
    mount('<section class="view">' +
      '<div class="hero"><p class="k">LIBRARY</p><h1>七款游戏<span>EACH WITH ITS OWN PAGE</span></h1>' +
      '<p>点开任意一款：可用码 → 兑换步骤 → 版本要点 → 抽取顺序 → 过期存档 → 来源。</p></div>' +
      '<div class="ggrid">' + cards + '</div>' +
      '<div class="note"><p><b>今晚 0 点截止的 6 枚</b>在「兑换码」页最上面，先兑那个。</p></div>' +
      '</section>');
  }

  /* ---------- 攻略 ---------- */
  function renderGuides() {
    var blocks = ids.map(function (id) {
      var g = G[id];
      var pts = g.order.slice(0, 3).map(function (o) { return '<li>' + o + '</li>'; }).join('');
      return '<div class="card" style="padding:15px 15px 13px;margin-top:10px">' +
        '<div style="display:flex;align-items:baseline;gap:8px"><h3 style="font-size:14.5px;color:#f2ead8">' + g.name + '</h3>' +
        '<span style="font:9px/1 ui-monospace,monospace;letter-spacing:.14em;color:#5f6878">' + g.version + '</span></div>' +
        '<div class="verdict" style="margin-top:10px;font-size:11.5px">' + g.verdict + '</div>' +
        '<ol class="order" style="margin-top:10px;font-size:11.5px">' + pts + '</ol>' +
        '<button class="back" style="margin-top:12px" data-go="#/game/' + id + '">完整攻略 →</button></div>';
    }).join('');
    mount('<section class="view">' +
      '<div class="hero"><p class="k">GUIDES</p><h1>这版本怎么抽<span>VERDICT · PULL ORDER</span></h1>' +
      '<p>按账号缺口给的顺序，不是强度榜。每条结论都能在游戏页的「来源」里找到出处。</p></div>' +
      blocks + '</section>');
  }

  /* ---------- 关于 ---------- */
  function renderAbout() {
    mount('<section class="view">' +
      '<div class="hero"><p class="k">METHOD</p><h1>关于「100% 有效」<span>WHY NOBODY CAN PROMISE IT</span></h1>' +
      '<p>第三方进不了你的账号实测，所以这句话不可证。站里用四级标注替代，过期的单独归档。</p></div>' +
      '<div class="levels">' +
      '<div class="lv"><span class="lvl lvl-a">A</span><div><h4>官方公布 · 窗口内</h4><p>官方前瞻、官网新闻、官微直接发布，且当前在有效期内。仍可能因服务器、等级、限量失败。</p></div></div>' +
      '<div class="lv"><span class="lvl lvl-b">B</span><div><h4>多方标注</h4><p>九游、3DM、Game8、Dot Esports 等同时列出，官方未单独公告。数量最多，也最容易夹旧码。</p></div></div>' +
      '<div class="lv"><span class="lvl lvl-c">C</span><div><h4>待验证</h4><p>单一来源，或来源口径冲突（同一条码两个截止日）。先试，别当必然。</p></div></div>' +
      '<div class="lv"><span class="lvl" style="color:#8b93a1;border-color:rgba(255,255,255,.16)">D</span><div><h4>已过期</h4><p>单独归档，不混进“可用”凑数。多数站点把过期码留在正文，正是翻车主因。</p></div></div>' +
      '</div>' +
      '<div class="note"><p><b>承诺：</b>每条码有出处、有核验时间、有过期归档。<b>不承诺：</b>你点开时它一定还能兑。</p></div>' +
      '<div class="meta-grid">' +
      '<div><b>7 款 / 50 枚</b><span>在库规模</span></div>' +
      '<div><b>17 枚 A 级</b><span>官方确认</span></div>' +
      '<div><b>2026-12-13</b><span>最后核验</span></div>' +
      '<div><b>MIT</b><span>源码许可</span></div>' +
      '</div>' +
      '<div class="src"><a href="https://github.com/CianLaw/silver-palace-codes" target="_blank" rel="noopener">源码与数据<small>GitHub</small></a>' +
      '<a href="https://github.com/CianLaw/LiquidBottomBar" target="_blank" rel="noopener">底栏参考 LiquidBottomBar<small>Apache-2.0</small></a></div>' +
      '<div class="note"><p><b>装到桌面：</b>iOS Safari 点分享 →「添加到主屏幕」；Android Chrome 菜单 →「安装应用」。之后就是全屏、无地址栏的样子。</p></div>' +
      '</section>');
  }

  /* ---------- 游戏详情 ---------- */
  function renderGame(id) {
    var g = G[id];
    var tickets = g.codes.map(function (c) {
      var w = c[3] === 'A' ? '' : ' w';
      return '<article class="tk' + w + '">' +
        '<div class="st"><i></i>' + LV[c[3]] + '</div>' +
        '<p class="code">' + c[0] + '</p>' +
        '<p class="sub">' + c[1] + '</p>' +
        '<dl><dt>有效期</dt><dd>' + c[2] + '</dd><dt>备注</dt><dd>' + c[4] + '</dd></dl>' +
        '<button class="cp" data-copy="' + c[0] + '">复制兑换码</button></article>';
    }).join('');
    var steps = g.steps.map(function (s) { return '<div class="step"><h4>' + s[0] + '</h4><p>' + s[1] + '</p></div>'; }).join('');
    var facts = g.facts.map(function (f) { return '<tr><td>' + f[0] + '</td><td>' + f[1] + '</td><td>' + (f[2] || '—') + '</td></tr>'; }).join('');
    var order = g.order.map(function (o) { return '<li>' + o + '</li>'; }).join('');
    var srcs = g.sources.map(function (s) {
      return '<a href="' + s[1] + '" target="_blank" rel="noopener">' + s[0] + '<small>' + s[1].split('/')[2] + '</small></a>';
    }).join('');
    var exp = '';
    if (g.expired.length) {
      exp = '<div class="sec"><div class="sec-h"><h2>已过期</h2><span>ARCHIVE</span></div>' +
        '<table class="tbl exp"><thead><tr><th>兑换码</th><th>原奖励</th><th>过期</th></tr></thead><tbody>' +
        g.expired.map(function (e) { return '<tr><td>' + e[0] + '</td><td>' + e[1] + '</td><td>' + e[2] + '</td></tr>'; }).join('') +
        '</tbody></table></div>';
    }
    mount('<section class="view">' +
      '<button class="back" data-go="#/games">← 游戏库</button>' +
      '<div class="dhead"><h1>' + g.name + '</h1><div class="en">' + g.en + '</div><p>' + g.blurb + '</p>' +
      '<div class="snap"><div>当前版本<b>' + g.version + '</b></div><div>关键时间<b>' + g.live + '</b></div>' +
      '<div>在库码<b>' + g.codes.length + ' 条</b></div><div>核验<b>2026-12-13 14:50</b></div></div></div>' +
      '<div class="sec"><div class="sec-h"><h2>可用兑换码</h2><span>REDEEM</span></div>' + tickets +
      '<div class="note"><p><b>兑换前确认：</b>服务器/渠道、账号等级、是否已兑过。都满足还无效，基本就是过期或限量发完。</p></div></div>' +
      '<div class="sec"><div class="sec-h"><h2>三步兑完</h2><span>HOW TO</span></div><div class="steps">' + steps + '</div></div>' +
      '<div class="sec"><div class="sec-h"><h2>一句话结论</h2><span>VERDICT</span></div><div class="verdict">' + g.verdict + '</div></div>' +
      '<div class="sec"><div class="sec-h"><h2>版本要点</h2><span>PATCH</span></div>' +
      '<table class="tbl"><thead><tr><th>项目</th><th>内容</th><th>备注</th></tr></thead><tbody>' + facts + '</tbody></table></div>' +
      '<div class="sec"><div class="sec-h"><h2>抽取 / 开荒顺序</h2><span>ORDER</span></div><ol class="order">' + order + '</ol>' +
      '<div class="warn"><b>别踩这个坑</b><p>' + g.warn + '</p></div></div>' +
      exp +
      '<div class="sec"><div class="sec-h"><h2>来源</h2><span>SOURCES</span></div><div class="src">' + srcs + '</div></div>' +
      '</section>');
  }

  /* ---------- 交互 ---------- */
  document.addEventListener('click', function (e) {
    var cp = e.target.closest('[data-copy]');
    if (cp) { copy(cp.getAttribute('data-copy')); return; }
    var go = e.target.closest('[data-go]');
    if (go) { location.hash = go.getAttribute('data-go'); return; }
    var chip = e.target.closest('.chip');
    if (chip) {
      state.filter = chip.getAttribute('data-f');
      [].slice.call(document.querySelectorAll('.chip')).forEach(function (c) { c.classList.toggle('on', c === chip); });
      paintRows();
      return;
    }
    var tab = e.target.closest('.tab');
    if (tab) {
      var name = tab.dataset.tab;
      state.filter = 'all'; state.q = '';
      location.hash = '#/' + name;
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') { state.q = e.target.value; paintRows(); }
  });

  // 按压反馈：整条胶囊微缩，选中块浮内阴影
  lbar.addEventListener('pointerdown', function () { lbar.classList.add('press'); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
    lbar.addEventListener(ev, function () { lbar.classList.remove('press'); });
  });

  // 顶光随设备倾斜移动（量化到 3°，无传感器时停在中间）
  var lastQ = null;
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    var q = Math.round(-e.gamma / 3) * 3;
    q = Math.max(-36, Math.min(36, q));
    if (q === lastQ) return;
    lastQ = q;
    document.documentElement.style.setProperty('--light', (50 + q * 0.55) + '%');
  }, { passive: true });

  // iOS 需用户手势才能读陀螺仪：首次触碰时申请一次
  var asked = false;
  document.addEventListener('pointerdown', function () {
    if (asked) return; asked = true;
    var D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') { D.requestPermission().catch(function () {}); }
  }, { once: true });

  window.addEventListener('hashchange', route);
  route();
})();
