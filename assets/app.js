(function(){
  "use strict";

  /* ---------- 倒计时 ---------- */
  var LAUNCH = Date.parse("2026-12-14T11:00:00+08:00");
  var CODE_END = Date.parse("2026-12-21T23:59:59+08:00");
  var el = {
    d: document.getElementById("cdD"),
    h: document.getElementById("cdH"),
    m: document.getElementById("cdM"),
    s: document.getElementById("cdS"),
    cap: document.getElementById("cdCap"),
    mini: document.getElementById("miniCd")
  };

  function pad(n){ return n < 10 ? "0" + n : String(n); }

  function renderCountdown(){
    var now = Date.now();
    var target, label;

    if (now < LAUNCH){
      target = LAUNCH;
      label = "距离 12 月 14 日 11:00 开服";
    } else if (now < CODE_END){
      target = CODE_END;
      label = "已开服 · 兑换码剩余时间";
    } else {
      target = null;
      label = "兑换期已结束（2026.12.21 23:59）";
    }

    if (!target){
      el.d.textContent = el.h.textContent = el.m.textContent = el.s.textContent = "00";
      el.cap.textContent = label;
      el.mini.textContent = "已结束";
      return;
    }

    var diff = Math.max(0, target - now);
    var day = Math.floor(diff / 86400000);
    var hour = Math.floor(diff % 86400000 / 3600000);
    var min = Math.floor(diff % 3600000 / 60000);
    var sec = Math.floor(diff % 60000 / 1000);

    el.d.textContent = pad(day);
    el.h.textContent = pad(hour);
    el.m.textContent = pad(min);
    el.s.textContent = pad(sec);
    el.cap.textContent = label;

    if (now < LAUNCH){
      el.mini.textContent = pad(day) + "天 " + pad(hour) + ":" + pad(min) + ":" + pad(sec);
    } else {
      el.mini.textContent = "兑码剩 " + pad(day) + "天";
    }
  }

  renderCountdown();
  setInterval(renderCountdown, 1000);

  /* ---------- 复制 ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove("show"); }, 2200);
  }

  function legacyCopy(text){
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch(e){ ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text){
    if (navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(text).then(function(){
        showToast("已复制 " + text + " · 开服后粘贴");
      }).catch(function(){
        legacyCopy(text) ? showToast("已复制 " + text) : showToast("复制失败，请长按手动选择");
      });
    } else {
      legacyCopy(text) ? showToast("已复制 " + text) : showToast("复制失败，请长按手动选择");
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function(btn){
    btn.addEventListener("click", function(){
      var code = btn.getAttribute("data-copy");
      copyText(code);
      if (btn.classList.contains("copy")){
        var old = btn.innerHTML;
        btn.classList.add("done");
        btn.innerHTML = "✓ 已复制，12.14 开服后使用";
        setTimeout(function(){
          btn.classList.remove("done");
          btn.innerHTML = old;
        }, 2400);
      }
    });
  });

  /* ---------- 开服清单记忆 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-ck]"), function(box){
    var key = "sp-check-" + box.getAttribute("data-ck");
    try { if (localStorage.getItem(key) === "1") box.checked = true; } catch(e){}
    box.addEventListener("change", function(){
      try { localStorage.setItem(key, box.checked ? "1" : "0"); } catch(e){}
    });
  });

  /* ---------- 进场动效 ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function show(el){ el.classList.add("in"); }

  // 视口内即显示；另加滚动兜底，避免快速滑动/锚点跳转漏触发
  function sweep(){
    var vh = window.innerHeight || 800;
    reveals.forEach(function(el){
      if (el.classList.contains("in")) return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.95 && r.bottom > -40) show(el);
    });
  }

  if ("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){ show(en.target); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    reveals.forEach(function(r){ io.observe(r); });
  }

  var ticking = false;
  function onScroll(){
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function(){ sweep(); ticking = false; });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("load", sweep);
  sweep();

  /* ---------- 导航高亮 ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = links.map(function(a){ return document.querySelector(a.getAttribute("href")); }).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length){
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){
          links.forEach(function(a){
            a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function(s){ spy.observe(s); });
  }
})();
