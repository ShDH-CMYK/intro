(function () {
  'use strict';

  /* ?preview=1：跳过入场、直接显示全部内容 */
  var preview = window.__PREVIEW__ === true || /[?&]preview=1/.test(location.search);
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ACCOUNT = '咩咩小将的小确幸';

  if (preview) {
    document.documentElement.classList.add('preview');
    Array.prototype.forEach.call(
      document.querySelectorAll('.reveal, .sec'),
      function (el) { el.classList.add('in'); }
    );
    var pre0 = document.querySelector('.preloader');
    if (pre0) pre0.remove();
  }

  /* ---------- 入场 ---------- */
  var pre = document.querySelector('.preloader');
  var heroReveals = document.querySelectorAll('.hero .reveal');
  function revealHero() {
    Array.prototype.forEach.call(heroReveals, function (el, i) {
      setTimeout(function () { el.classList.add('in'); }, 110 + i * 85);
    });
  }
  if (pre && !preview) {
    if (prefersReduced) {
      pre.remove();
      revealHero();
    } else {
      document.body.style.overflow = 'hidden';
      setTimeout(function () {
        pre.classList.add('done');
        document.body.style.overflow = '';
        revealHero();
        setTimeout(function () { pre.remove(); }, 700);
      }, 650);
    }
  } else {
    revealHero();
  }

  /* ---------- 滚动显现 ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

  Array.prototype.forEach.call(
    document.querySelectorAll('.sec'),
    function (el) { io.observe(el); }
  );
  Array.prototype.forEach.call(
    document.querySelectorAll('.reveal'),
    function (el) { if (!el.closest('.hero')) io.observe(el); }
  );

  /* ---------- 南昌时间 ---------- */
  var clock = document.getElementById('nctime');
  function tick() {
    if (!clock) return;
    var text = '';
    try {
      var parts = new Intl.DateTimeFormat('zh-CN', {
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false, timeZone: 'Asia/Shanghai'
      }).formatToParts(new Date());
      function get(type) {
        var hit = parts.filter(function (p) { return p.type === type; })[0];
        return hit ? hit.value : '00';
      }
      text = get('hour') + ':' + get('minute') + ':' + get('second');
    } catch (e) {
      text = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    }
    clock.textContent = text;
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Toast ---------- */
  var toast = document.querySelector('.toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3600);
  }

  /* ---------- 复制公众号名 ---------- */
  function copyFallback(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  var toastMsg = '已复制「' + ACCOUNT + '」· 报暗号「咩咩」通过验证 🐑';
  Array.prototype.forEach.call(
    document.querySelectorAll('[data-copy-account]'),
    function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ACCOUNT).then(function () {
            showToast(toastMsg);
          }).catch(function () {
            showToast(copyFallback(ACCOUNT) ? toastMsg : '复制失败，请手动搜索：' + ACCOUNT);
          });
        } else {
          showToast(copyFallback(ACCOUNT) ? toastMsg : '复制失败，请手动搜索：' + ACCOUNT);
        }
      });
    }
  );

  /* ---------- 冷知识抽取 ---------- */
  var facts = [
    '手机相册里云的照片，比人的照片多三倍。',
    '为了写一篇推文，在食堂连吃五天同一道菜。',
    '桌游局最常拿到的身份是「平民」，而且第一晚就出局。',
    '会为了一个标点符号纠结十分钟。',
    '骑车时最常听的歌单叫「踩踏板别停」。',
    '奶茶固定三分糖，但珍珠要加两份。',
    '逛超市会在调味品区站很久，什么也不买。',
    '写公众号的习惯是先把标题写好，正文再慢慢补。',
    '闹钟设五个，真正叫醒我的是室友。',
    '手机备忘录里躺着 30 多条没写完的选题。'
  ];
  var factBtn = document.getElementById('factBtn');
  var factRoll = document.getElementById('factRoll');
  var lastFact = -1;
  if (factBtn && factRoll) {
    factBtn.addEventListener('click', function () {
      var i = Math.floor(Math.random() * facts.length);
      if (facts.length > 1 && i === lastFact) i = (i + 1) % facts.length;
      lastFact = i;
      factRoll.classList.add('flip');
      setTimeout(function () {
        factRoll.textContent = '№ ' + (i + 1) + ' — ' + facts[i];
        factRoll.classList.remove('flip');
      }, 160);
    });
  }

  /* ---------- 身份卡鼠标跟随 ---------- */
  var card = document.querySelector('.idcard');
  if (card && !prefersReduced && window.matchMedia('(hover: hover)').matches) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5;
      var dy = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform =
        'rotate(' + (-1.4 + dx * 3) + 'deg) translate(' + (dx * 5) + 'px,' + (dy * 5) + 'px)';
    });
    card.addEventListener('mouseleave', function () {
      card.style.transform = '';
    });
  }
})();
