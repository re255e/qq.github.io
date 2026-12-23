/* ==========================================================================
   林知远 · 个人主页脚本
   包含：主题切换 / 移动菜单 / 滚动出现 / 数字滚动 / 终端打字 / 雷达图 / 表单
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  var sleep = function (ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  };

  /* ---------------- 1. 主题切换（深色 / 浅色） ---------------- */
  var themeBtn = document.getElementById('themeBtn');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('lzy-theme-2', theme);
    } catch (e) {
      /* 隐私模式下读写失败可忽略 */
    }
  }

  (function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem('lzy-theme-2');
    } catch (e) {}

    if (saved !== 'dark' && saved !== 'light') {
      saved = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    applyTheme(saved);
  })();

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* ---------------- 2. 移动端菜单 ---------------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  var navList = document.getElementById('navList');

  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  if (navList) {
    navList.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
  }

  window.addEventListener('resize', function () {
    if (window.innerWidth > 760) closeMenu();
  });

  /* ---------------- 3. 顶部栏状态 & 回到顶部 ---------------- */
  var header = document.getElementById('siteHeader');
  var toTop = document.getElementById('toTop');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('scrolled', y > 10);
    if (toTop) toTop.classList.toggle('show', y > 420);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- 4. 滚动淡入 ---------------- */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    revealEls.forEach(function (el) {
      revealIO.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('in');
    });
  }

  /* ---------------- 5. 导航高亮跟随 ---------------- */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav-link');

  if ('IntersectionObserver' in window && sections.length) {
    var spyIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach(function (sec) {
      spyIO.observe(sec);
    });
  }

  /* ---------------- 6. 数字滚动 ---------------- */
  var counters = document.querySelectorAll('[data-count]');

  function runCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var duration = 1200;
    var startTime = null;

    function tick(now) {
      if (startTime === null) startTime = now;
      var progress = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && counters.length) {
    var countIO = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) {
      countIO.observe(el);
    });
  } else {
    counters.forEach(function (el) {
      el.textContent = el.getAttribute('data-count');
    });
  }

  /* ---------------- 7. 技能雷达图（SVG 由脚本绘制） ---------------- */
  var radarData = [
    { label: 'Web 安全', value: 65 },
    { label: 'Linux', value: 72 },
    { label: 'Python', value: 68 },
    { label: '网络协议', value: 70 },
    { label: '密码学', value: 55 },
    { label: '应急响应', value: 45 }
  ];

  function buildRadar(data) {
    var svg = document.getElementById('radar');
    if (!svg) return;

    var CX = 150;
    var CY = 126;
    var R = 70;
    var n = data.length;

    function point(i, ratio) {
      var angle = ((-90 + (i * 360) / n) * Math.PI) / 180;
      return [CX + R * ratio * Math.cos(angle), CY + R * ratio * Math.sin(angle)];
    }

    function polygon(ratioOf) {
      return data
        .map(function (d, i) {
          var p = point(i, ratioOf(d, i));
          return p[0].toFixed(1) + ',' + p[1].toFixed(1);
        })
        .join(' ');
    }

    var out = '';

    // 三层网格
    [0.34, 0.67, 1].forEach(function (r) {
      out += '<polygon class="radar-grid" points="' + polygon(function () { return r; }) + '" />';
    });

    // 六条轴线
    data.forEach(function (d, i) {
      var p = point(i, 1);
      out +=
        '<line class="radar-axis" x1="' + CX + '" y1="' + CY + '" x2="' + p[0].toFixed(1) +
        '" y2="' + p[1].toFixed(1) + '" />';
    });

    // 数据区域
    out +=
      '<polygon class="radar-area" points="' +
      polygon(function (d) { return d.value / 100; }) + '" />';

    // 数据点
    data.forEach(function (d, i) {
      var p = point(i, d.value / 100);
      out += '<circle class="radar-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" />';
    });

    // 文字标签
    data.forEach(function (d, i) {
      var p = point(i, 1.3);
      var anchor = 'middle';
      if (p[0] < CX - 6) anchor = 'end';
      else if (p[0] > CX + 6) anchor = 'start';
      out +=
        '<text class="radar-label" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) +
        '" text-anchor="' + anchor + '">' + d.label + '</text>';
    });

    svg.innerHTML = out;
  }

  buildRadar(radarData);

  /* ---------------- 8. 首屏终端打字效果 ---------------- */
  var termScript = [
    { cmd: 'whoami', out: ['林知远 · 信息安全技术应用 2025 级'] },
    {
      cmd: 'cat focus.txt',
      out: [
        'Web 安全：OWASP Top 10 复现与修复',
        '密码学基础：对称 / 非对称、哈希与签名',
        'Linux 与抓包，日志里找线索'
      ]
    },
    { cmd: 'ls ~/notes | wc -l', out: ['68'] }
  ];

  async function typeInto(el, text, speed) {
    for (var i = 0; i < text.length; i++) {
      el.textContent += text.charAt(i);
      await sleep(speed || 45);
    }
  }

  (async function runTerminal() {
    var body = document.getElementById('termBody');
    if (!body) return;

    for (var i = 0; i < termScript.length; i++) {
      var step = termScript[i];

      var cmdLine = document.createElement('div');
      cmdLine.className = 'term-line';
      var prompt = document.createElement('span');
      prompt.className = 'term-prompt';
      prompt.textContent = '➜  ~ ';
      var cmd = document.createElement('span');
      cmd.className = 'term-cmd';
      cmdLine.appendChild(prompt);
      cmdLine.appendChild(cmd);
      body.appendChild(cmdLine);

      await typeInto(cmd, step.cmd, 55);
      await sleep(200);

      for (var j = 0; j < step.out.length; j++) {
        var outLine = document.createElement('div');
        outLine.className = 'term-line term-out';
        outLine.textContent = step.out[j];
        body.appendChild(outLine);
        await sleep(160);
      }

      await sleep(360);
    }

    var cursorLine = document.createElement('div');
    cursorLine.className = 'term-line';
    var cursorPrompt = document.createElement('span');
    cursorPrompt.className = 'term-prompt';
    cursorPrompt.textContent = '➜  ~ ';
    var cursor = document.createElement('span');
    cursor.className = 'term-cursor';
    cursorLine.appendChild(cursorPrompt);
    cursorLine.appendChild(cursor);
    body.appendChild(cursorLine);
  })();

  /* ---------------- 9. 首屏光晕跟随鼠标 ---------------- */
  (function followGlow() {
    var hero = document.querySelector('.hero');
    var glow = document.querySelector('.hero-glow');
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!hero || !glow || !canHover) return;

    hero.addEventListener('pointermove', function (e) {
      var rect = hero.getBoundingClientRect();
      glow.style.setProperty('--mx', e.clientX - rect.left + 'px');
      glow.style.setProperty('--my', e.clientY - rect.top + 'px');
    });
  })();

  /* ---------------- 10. 联系表单（纯前端校验与提示） ---------------- */
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var nameEl = document.getElementById('name');
      var emailEl = document.getElementById('email');
      var msgEl = document.getElementById('message');

      var nameVal = nameEl.value.trim();
      var emailVal = emailEl.value.trim();
      var msgVal = msgEl.value.trim();

      // 先清掉上一次的错误状态
      [nameEl, emailEl, msgEl].forEach(function (el) {
        el.parentElement.classList.remove('invalid');
      });
      note.className = 'form-note';
      note.textContent = '';

      var firstBad = null;

      if (!nameVal) {
        nameEl.parentElement.classList.add('invalid');
        firstBad = firstBad || nameEl;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        emailEl.parentElement.classList.add('invalid');
        firstBad = firstBad || emailEl;
      }
      if (msgVal.length < 5) {
        msgEl.parentElement.classList.add('invalid');
        firstBad = firstBad || msgEl;
      }

      if (firstBad) {
        note.className = 'form-note err';
        note.textContent = '请检查标红的字段：称呼必填，邮箱格式要正确，留言至少写 5 个字。';
        firstBad.focus();
        return;
      }

      // 校验通过：静态站点不会真的发请求，改为生成一封邮件草稿
      var subject = '来自个人主页：' + nameVal;
      var bodyText = msgVal + '\n\n—— ' + nameVal + ' <' + emailVal + '>';
      var mailto =
        'mailto:linzhiyuan@example.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(bodyText);

      note.className = 'form-note ok';
      note.textContent = '内容检查通过。这是纯静态页面，不会真的发送数据 —— ';

      var link = document.createElement('a');
      link.href = mailto;
      link.textContent = '用邮件客户端发送 →';
      link.style.color = 'var(--accent)';
      link.style.fontWeight = '600';
      note.appendChild(link);

      form.reset();
    });
  }

  /* ---------------- 11. 页脚年份 ---------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------- 12. 控制台小彩蛋 ---------------- */
  console.log('%c> 你好，同行。', 'color:#b39b77;font-size:15px;font-weight:700;');
  console.log(
    '%c既然打开了控制台，说明我们大概是同类人。\n想聊题目、组队或者吐槽课程，邮件找我：linzhiyuan@example.com',
    'color:#fff582;font-size:12px;line-height:1.7;'
  );
})();
