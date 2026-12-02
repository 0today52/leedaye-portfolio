/* ===== Section 1 : 유리잔에 맺힌 물방울 ===== */
/* 히어로 배경에 결로처럼 물방울을 흩뿌림(18개). 문장이 있는 가운데와 세로선 쪽은 비움.
   6~10초마다 큰 물방울 하나가 가장자리에서 흘러내리고(짧은 꼬리), 끝에서 반죽에 물이 배어들듯 둥글게 번지며 스며듦.
   매번 같은 배치가 나오도록 고정된 난수(seed)를 씀 */
(function () {
  var hero = document.querySelector('.hero');
  var inner = hero && hero.querySelector('.hero-inner');
  if (!hero || !inner) return;

  var seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  // 실제 화면 크기·문장 위치 기준으로 배치 (반응형: 폭·높이는 %로 저장해서 화면이 바뀌어도 비율 유지)
  var W = hero.offsetWidth || 1920, H = hero.offsetHeight || 1316;
  var copy = inner.querySelector('.hero-txt') || inner;
  var hr = hero.getBoundingClientRect(), cr = copy.getBoundingClientRect();
  var cx = cr.left - hr.left + cr.width / 2, cy = cr.top - hr.top + cr.height / 2;
  var rx = cr.width / 2 + Math.min(160, W * 0.08), ry = cr.height / 2 + 130;
  var small = W < 768;                          // 휴대폰: 개수와 큰 물방울 크기를 줄임
  var box = document.createElement('div');
  box.className = 'hero-dew';
  box.setAttribute('aria-hidden', 'true');

  var COUNT = small ? 10 : 18, placed = 0, tries = 0;
  while (placed < COUNT && tries < 2000) {
    tries++;
    var x = rand() * W, y = 90 + rand() * (H - 90);
    // 문장 영역(가운데 타원)과 세로선 줄은 비움
    var dx = (x - cx) / rx, dy = (y - cy) / ry;
    if (dx * dx + dy * dy < 1) continue;
    if (Math.abs(x - W / 2) < 40 && y > cr.bottom - hr.top) continue;
    // 크기: 대부분 작게, 가끔 중간, 드물게 크게
    var r = rand(), size;
    if (r < 0.72) size = 3 + rand() * 7;         // 3~10px
    else if (r < 0.94) size = 11 + rand() * 10;  // 11~21px
    else size = 24 + rand() * 12;                // 24~36px
    if (small) size *= 0.7;
    var d = document.createElement('span');
    d.className = 'dew';
    d.style.left = (x / W * 100) + '%';
    d.style.top = (y / H * 100) + '%';
    d.style.setProperty('--s', size.toFixed(1) + 'px');
    d.style.setProperty('--o', (0.55 + rand() * 0.45).toFixed(2));   // 진하기도 제각각
    d.style.setProperty('--d', (0.2 + rand() * 1.8).toFixed(2) + 's');
    box.appendChild(d);
    placed++;
  }
  hero.insertBefore(box, inner);

  // ---- 가끔 큰 물방울 하나가 흘러내림 (지나간 자리에 물자국 → 서서히 마름) ----
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !box.animate) return;
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);
  }

  function slide() {
    if (visible && !document.hidden) {
      // 문장을 피해 왼쪽·오른쪽 가장자리 구역에서 시작 (화면 폭의 3~23% / 77~97%)
      W = hero.offsetWidth; H = hero.offsetHeight;
      var left = Math.random() < 0.5;
      var x = (left ? 0.03 : 0.77) * W + Math.random() * 0.2 * W;
      var y = H * (0.08 + Math.random() * 0.2);
      var size = (18 + Math.random() * 10) * (small ? 0.75 : 1);
      var len = (260 + Math.random() * 220) * Math.max(0.5, Math.min(1, H / 1316));
      var dur = 4200 + Math.random() * 2000;

      var drop = document.createElement('span');
      drop.className = 'dew dew--slide';
      drop.style.left = (x / W * 100) + '%';
      drop.style.top = y + 'px';
      drop.style.setProperty('--s', size.toFixed(1) + 'px');
      box.appendChild(drop);

      // 맺힘 → 잠깐 머묾 → 점점 빨라지며 미끄러짐(짧은 꼬리가 따라붙음) → 닿는 순간 납작하게 퍼지며 사라짐
      drop.animate([
        { transform: 'scale(.3)', opacity: 0, offset: 0 },
        { transform: 'scale(1)', opacity: 1, offset: 0.15 },
        { transform: 'translateY(0)', opacity: 1, offset: 0.3 },
        { transform: 'translateY(' + len * 0.92 + 'px)', opacity: 1, offset: 0.92 },
        { transform: 'translateY(' + len + 'px) scale(1.35, .45)', opacity: 0, offset: 1 }
      ], { duration: dur, easing: 'cubic-bezier(.55, 0, .75, 1)', fill: 'forwards' })
        .onfinish = function () { drop.remove(); };

      // 닿는 순간(진행 92% 지점) 바로 스며듦: 반죽에 물이 배어들듯 둥근 얼룩이 번졌다가 천천히 사라짐
      setTimeout(function () {
        var soak = document.createElement('span');
        soak.className = 'dew-soak';
        soak.style.left = ((x + size / 2) / W * 100) + '%';
        soak.style.top = (y + len + size * 0.6) + 'px';
        soak.style.setProperty('--s', (size * 2.4).toFixed(1) + 'px');
        box.appendChild(soak);
        soak.animate([
          { transform: 'translate(-50%, -50%) scale(.55)', opacity: 1 },
          { transform: 'translate(-50%, -50%) scale(1.4)', opacity: 0.9, offset: 0.25 },
          { transform: 'translate(-50%, -50%) scale(2.3)', opacity: 0 }
        ], { duration: 3200, easing: 'cubic-bezier(.22, .61, .36, 1)', fill: 'forwards' })
          .onfinish = function () { soak.remove(); };
      }, dur * 0.92);
    }
    setTimeout(slide, 6000 + Math.random() * 4000);
  }
  setTimeout(slide, 3500);   // 문장 등장이 끝난 뒤 첫 번째
})();

/* ===== Section 1 → 2 : 이어지는 세로선 ===== */
/* 히어로 문장 아래(시안 간격 192px)에서 About 제목 위까지 선을 잇고, 스크롤한 만큼 초록으로 채움 */
(function () {
  var line = document.querySelector('.flow-line');
  var fill = line && line.querySelector('.flow-fill');
  var from = document.querySelector('.hero-txt');
  var about = document.querySelector('.about');
  var sticky = document.querySelector('.about-sticky');
  var title = document.querySelector('.about .sec-title');
  if (!line || !fill || !from || !about || !sticky || !title) return;

  var GAP_TOP = 192;   // 문장 아래 ~ 선 시작 (시안 간격, 태블릿·휴대폰은 measure()에서 줄임)
  var GAP_BOTTOM = 28; // 선 끝과 About 제목 사이
  var LEAD = 0.75;     // 화면 높이의 75% 지점까지 채움
  var top = 0, height = 0, ticking = false;

  function measure() {
    GAP_TOP = window.innerWidth > 1024 ? 192 : Math.round(Math.min(140, window.innerHeight * 0.1));
    var y = window.scrollY;
    top = from.getBoundingClientRect().bottom + y + GAP_TOP;
    // About이 화면에 고정되기 직전 기준의 제목 위치 (고정 중에도 같은 값이 나오도록 sticky 안쪽 거리로 계산)
    var titleTop = about.getBoundingClientRect().top + y +
      (title.getBoundingClientRect().top - sticky.getBoundingClientRect().top);
    height = Math.max(0, titleTop - GAP_BOTTOM - top);
    line.style.top = top + 'px';
    line.style.height = height + 'px';
    paint();
  }

  function paint() {
    ticking = false;
    var edge = window.scrollY + window.innerHeight * LEAD;
    fill.style.setProperty('--fill', Math.min(height, Math.max(0, edge - top)) + 'px');
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(paint); }
  }, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure); // 웹폰트 적용 후 다시 계산
  measure();
})();

/* ===== Section 2 : About ===== */
/* 고정된 About 섹션: 스크롤하면 녹색 점이 항목을 한 칸씩 따라 내려가고,
   EDUCATION 마지막 항목을 지나면 CERTIFICATE로 교체 */
(function () {
  var section = document.querySelector('.about');
  if (!section) return;
  var DOT_CENTER = 38.5; // li 안에서 점 중심의 y 위치 (CSS .about-list li::after와 맞춤)
  var BEAD = 13;         // 움직이는 점 크기

  var panels = Array.prototype.map.call(section.querySelectorAll('.about-block'), function (block) {
    var list = block.querySelector('.about-list');
    var fill = document.createElement('span');
    var bead = document.createElement('span');
    fill.className = 'about-fill';
    bead.className = 'about-bead';
    fill.setAttribute('aria-hidden', 'true');
    bead.setAttribute('aria-hidden', 'true');
    list.appendChild(fill);
    list.appendChild(bead);
    return { block: block, items: list.querySelectorAll('li'), fill: fill, bead: bead };
  });
  var total = panels.reduce(function (n, p) { return n + p.items.length; }, 0);
  var currentStep = -1;
  var ticking = false;

  function render(step) {
    var offset = 0;
    panels.forEach(function (p) {
      var n = p.items.length;
      var active = step >= offset && step < offset + n;
      var local = Math.min(n - 1, Math.max(0, step - offset));
      var target = p.items[local];
      var first = p.items[0];

      p.block.classList.toggle('is-active', active);
      p.block.setAttribute('aria-hidden', active ? 'false' : 'true');
      Array.prototype.forEach.call(p.items, function (li, i) {
        li.classList.toggle('is-past', i < local);
      });
      p.bead.style.setProperty('--y', (target.offsetTop + DOT_CENTER - BEAD / 2) + 'px');
      p.fill.style.setProperty('--fill', (target.offsetTop - first.offsetTop) + 'px');
      offset += n;
    });
  }

  function update() {
    ticking = false;
    var rect = section.getBoundingClientRect();
    var scrollable = rect.height - window.innerHeight;
    var progress = scrollable > 0 ? -rect.top / scrollable : 0;
    var step = Math.min(total - 1, Math.max(0, Math.floor(progress * total)));
    if (step === currentStep) return;
    currentStep = step;
    render(step);
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', function () { currentStep = -1; update(); });
  update();
})();

/* ===== Section 3 : Skills ===== */
/* 섹션이 화면에 35% 들어오면 막대가 차오르고 퍼센트 숫자도 0부터 올라감 (한 번만) */
(function () {
  var section = document.querySelector('.skills');
  if (!section) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = section.querySelectorAll('.skill');
  // 목표 숫자를 0%로 바꾸기 전에 먼저 저장
  Array.prototype.forEach.call(items, function (item) {
    var pct = item.querySelector('.skill-pct');
    pct.dataset.to = parseInt(pct.textContent, 10) || 0;
  });

  function countUp(el, to, delay) {
    var duration = 1400;
    setTimeout(function () {
      var start = null;
      function step(now) {
        if (start === null) start = now;
        var t = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - t, 3); // 막대와 같은 감속
        el.textContent = Math.round(to * eased) + '%';
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, delay);
  }

  function start() {
    section.classList.add('is-in');
    if (reduce) return;
    Array.prototype.forEach.call(items, function (item, i) {
      var pct = item.querySelector('.skill-pct');
      countUp(pct, parseInt(pct.dataset.to, 10), i * 120); // CSS transition-delay와 맞춤
    });
  }

  if (!('IntersectionObserver' in window)) { start(); return; }
  if (!reduce) {
    Array.prototype.forEach.call(items, function (item) {
      item.querySelector('.skill-pct').textContent = '0%';
    });
  }
  var io = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { start(); io.disconnect(); }
  }, { threshold: 0.35 });
  io.observe(section);
})();

/* ===== Section 4 : Works ===== */
/* 필터 탭: 누른 카테고리의 카드만 보여줌 */
(function () {
  var tabs = document.querySelectorAll('.works-tabs button');
  var works = document.querySelectorAll('.work');
  Array.prototype.forEach.call(tabs, function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.dataset.filter;
      Array.prototype.forEach.call(tabs, function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      Array.prototype.forEach.call(works, function (w) {
        w.hidden = !(filter === 'all' || w.dataset.category === filter);
      });
      document.dispatchEvent(new CustomEvent('works:filtered'));
    });
  });
})();

/* 섹션 등장: 화면에 25% 들어오면 .is-in → 제목·탭, 카드, 진행 막대가 차례로 떠오름 (한 번만) */
(function () {
  var section = document.querySelector('.works');
  if (!section) return;
  if (!('IntersectionObserver' in window)) { section.classList.add('is-in'); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      section.classList.add('is-in');
      io.disconnect();
    });
  }, { threshold: 0.25 });
  io.observe(section);
})();

/* 카드 스와이퍼: 화살표 · 마우스로 끌기 · 진행 막대 (멈추는 위치는 CSS scroll-snap) */
(function () {
  var list = document.querySelector('.works-list');
  var nav = document.querySelector('.works-nav');
  if (!list || !nav) return;
  var prev = nav.querySelector('.works-prev');
  var next = nav.querySelector('.works-next');
  var bar = nav.querySelector('.works-progress span');

  // 한 번에 카드 한 장(+ 간격)씩 이동
  function step() {
    var card = list.querySelector('.work:not([hidden])');
    var gap = parseFloat(getComputedStyle(list).columnGap) || 38;   // 화면 크기별 간격(CSS)
    return card ? card.getBoundingClientRect().width + gap : list.clientWidth;
  }
  function update() {
    var max = list.scrollWidth - list.clientWidth;
    nav.hidden = max <= 2;                          // 3장 이하면 조작 버튼 숨김
    prev.disabled = list.scrollLeft <= 2;
    next.disabled = list.scrollLeft >= max - 2;
    var size = Math.min(100, list.clientWidth / list.scrollWidth * 100);
    var travel = 100 / size * 100 - 100;            // translateX %는 막대 자신의 너비 기준
    bar.style.setProperty('--size', size + '%');
    bar.style.setProperty('--pos', (max > 0 ? list.scrollLeft / max * travel : 0) + '%');
  }
  prev.addEventListener('click', function () { list.scrollBy({ left: -step(), behavior: 'smooth' }); });
  next.addEventListener('click', function () { list.scrollBy({ left: step(), behavior: 'smooth' }); });
  list.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  document.addEventListener('works:filtered', function () { list.scrollLeft = 0; update(); });

  // 마우스로 끌어서 넘기기 (터치는 브라우저 기본 가로 스크롤)
  var down = false, moved = false, startX = 0, startLeft = 0;
  list.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startLeft = list.scrollLeft;
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) { moved = true; list.classList.add('is-dragging'); }
    if (moved) list.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!down) return;
    down = false;
    if (!moved) return;
    var s = step();
    var target = Math.round(list.scrollLeft / s) * s;   // 가장 가까운 카드에 맞춰 멈춤
    list.classList.remove('is-dragging');
    list.scrollTo({ left: target, behavior: 'smooth' });
  });
  // 끌고 난 직후의 클릭은 팝업을 열지 않음
  list.addEventListener('click', function (e) {
    if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; }
  }, true);
  list.addEventListener('dragstart', function (e) { e.preventDefault(); });

  update();
})();

/* 카드를 누르면 새 탭 대신 상세 팝업을 띄움
   왼쪽: 분류 · 작품명 · 기간 · 기여도 · 사용 툴 · 웹페이지(+ 프로세스) 링크, 오른쪽: 썸네일
   li[data-contribution] "40%" / "100% 개인 작업", li[data-tools] "Figma, Claude Code",
   li[data-gallery] 이미지 여러 장(| 로 구분), li[data-app] 앱 주소, li[data-process] 프로세스 페이지 주소 (없으면 버튼을 숨김) */
(function () {
  var modal = document.querySelector('.work-modal');
  if (!modal || typeof modal.showModal !== 'function') return;   // 지원 안 하면 원래대로 링크 이동
  var root = document.documentElement;
  var $ = function (sel) { return modal.querySelector(sel); };
  var cat = $('.work-modal-cat'), title = $('.work-modal-title');
  var date = $('.wm-date'), contrib = $('.wm-contrib'), tools = $('.wm-tools');
  var web = $('.wm-web'), app = $('.wm-app'), proc = $('.wm-process');
  var img = $('.work-modal-thumb img');
  var byMouse = false;
  var media = $('.work-modal-media');
  var gallery = $('.work-modal-gallery');

  // 이미지 여러 장(data-gallery): 큰 이미지 + 아래 작은 썸네일. 누르면 큰 이미지가 바뀜
  function showShot(btn) {
    img.src = btn.dataset.src;
    img.alt = btn.dataset.alt;
    Array.prototype.forEach.call(gallery.children, function (b) {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
  }
  function buildGallery(list, title) {
    gallery.innerHTML = '';
    list.forEach(function (src, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.src = src;
      b.dataset.alt = title + ' 이미지 ' + (i + 1) + ' / ' + list.length;
      b.setAttribute('aria-label', (i + 1) + '번째 이미지 보기');
      b.innerHTML = '<img alt="">';
      b.firstChild.src = src;
      b.addEventListener('click', function () { showShot(b); });
      gallery.appendChild(b);
    });
    showShot(gallery.firstChild);
  }

  // 주소가 없으면 버튼을 흐리게 + 「준비 중」
  function setLink(a, url, label) {
    var ok = !!url && url !== '#';
    a.classList.toggle('is-disabled', !ok);
    if (ok) { a.href = url; a.removeAttribute('aria-disabled'); a.removeAttribute('tabindex'); }
    else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.tabIndex = -1; }
    a.firstChild.nodeValue = ok ? label : label + ' (준비 중)';
  }

  function open(work) {
    var link = work.querySelector('.work-link');
    var thumb = work.querySelector('.work-thumb img');
    var c = (work.dataset.contribution || '').trim();
    cat.textContent = work.querySelector('.work-cat').textContent;
    title.textContent = work.querySelector('.work-title').textContent;
    // 기간이 없는 작업(포스터 등)은 「기간」 줄을 통째로 숨김
    var d = work.querySelector('.work-date');
    date.textContent = d ? d.textContent : '';
    date.parentNode.hidden = !d;

    // 기여도: 글자로만 ("40%", "100% · 개인 작업"). 비어 있으면 「준비 중」
    contrib.innerHTML = '';
    contrib.classList.toggle('is-empty', !c);
    var m = c.match(/^(\d{1,3}%)\s*(.*)$/);
    var val = document.createElement('span');
    val.className = 'wm-val';
    if (m) {
      var b = document.createElement('b');
      b.textContent = m[1];
      val.appendChild(b);
      if (m[2]) val.appendChild(document.createTextNode(' · ' + m[2]));
    } else {
      val.textContent = c || '준비 중';
    }
    contrib.appendChild(val);
    var tags = work.querySelector('.work-tags');
    if (tags) contrib.appendChild(tags.cloneNode(true));

    // 사용 툴: 쉼표로 나눠서 칩으로
    var t = (work.dataset.tools || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    tools.innerHTML = '';
    tools.classList.toggle('is-empty', !t.length);
    if (t.length) {
      var ul = document.createElement('ul');
      ul.className = 'wm-tool-list';
      t.forEach(function (name) {
        var li = document.createElement('li');
        li.textContent = name;
        ul.appendChild(li);
      });
      tools.appendChild(ul);
    } else {
      tools.textContent = '준비 중';
    }

    var href = link.getAttribute('href');
    web.hidden = !href || href === '#';      // 링크 없는 작업(포스터 등)은 버튼 숨김
    if (!web.hidden) setLink(web, href, work.dataset.linkLabel || '웹페이지 보기');   // PDF 등은 data-link-label
    app.hidden = !work.dataset.app;         // 앱이 따로 있는 작업(큐핏)만 버튼 보임
    if (work.dataset.app) setLink(app, work.dataset.app, '앱 보기');
    proc.hidden = !work.dataset.process;   // 프로세스 페이지가 있는 작업만 버튼 보임
    if (work.dataset.process) setLink(proc, work.dataset.process, work.dataset.processLabel || '프로세스 페이지 보기');
    var shots = (work.dataset.gallery || '').split('|').map(function (x) { return x.trim(); }).filter(Boolean);
    var many = shots.length > 1;
    media.classList.toggle('is-gallery', many);
    gallery.hidden = !many;
    if (many) buildGallery(shots, title.textContent);
    else if (thumb) { img.src = thumb.src; img.alt = thumb.alt; }
    else { img.removeAttribute('src'); img.alt = ''; }

    root.classList.add('is-modal-open');
    modal.showModal();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.work'), function (work) {
    work.querySelector('.work-link').addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // 새 탭으로 열고 싶을 땐 그대로
      e.preventDefault();
      byMouse = e.detail > 0;   // 마우스 클릭이면 detail ≥ 1, 키보드(Enter)면 0
      open(work);
    });
  });

  $('.work-modal-close').addEventListener('click', function () { modal.close(); });
  // 팝업 바깥(어두운 배경)을 누르면 닫힘
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', function () {
    root.classList.remove('is-modal-open');
    // 닫으면 브라우저가 카드에 포커스를 돌려주는데, 마우스로 열었을 땐 카드에 효과가 남지 않게 포커스를 풀어줌
    if (byMouse) setTimeout(function () { if (document.activeElement) document.activeElement.blur(); }, 0);
  });
})();

/* ===== Section 5 : Contact ===== */
/* 고정된 Contact 섹션을 스크롤하는 동안, 색이 차오르는 높이를 0% → 100%로 */
(function () {
  var section = document.querySelector('.contact');
  if (!section) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // CSS 기본값 100%
  var ticking = false;

  function update() {
    ticking = false;
    var rect = section.getBoundingClientRect();
    var scrollable = rect.height - window.innerHeight;
    var progress = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 1;
    section.style.setProperty('--level', (progress * 100) + '%');
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* 이메일 누르면 메일 프로그램 대신 주소 복사 + 알림 */
(function () {
  var links = document.querySelectorAll('.js-copy');
  var toast = document.querySelector('.toast');
  if (!links.length || !toast) return;
  var timer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('is-show'); }, 1800);
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  Array.prototype.forEach.call(links, function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var text = link.dataset.copy;
      var done = function () { showToast('이메일 주소가 복사됐어요 ✓'); };
      var openMail = function () { window.location.href = link.href; }; // 복사가 안 되면 원래대로 메일 프로그램
      // 1) 클릭 순간 바로 복사 (대부분 브라우저에서 즉시 성공)
      if (fallbackCopy(text)) { done(); return; }
      // 2) 안 되면 클립보드 API
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, openMail);
      } else {
        openMail();
      }
    });
  });
})();

/* ===== Header ===== */
/* 1) 메뉴·로고 누르면 해당 섹션으로 부드럽게 이동
      고정 섹션은 보기 좋은 지점으로: Contact는 색이 다 찬 지점 */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.header');

  function targetY(id) {
    var HEADER = header ? header.offsetHeight : 86;   // 화면 크기별 헤더 높이(CSS)
    if (!id) return 0; // 로고(#) → 맨 위
    var el = document.getElementById(id);
    if (!el) return null;
    var top = el.getBoundingClientRect().top + window.scrollY;
    if (id === 'contact' && document.documentElement.classList.contains('js')) {
      return top + el.offsetHeight - window.innerHeight; // 색이 100% 찬 지점
    }
    if (id === 'about') return top;  // About은 자체적으로 헤더 높이만큼 비워 둠
    return top - HEADER + 1;
  }

  document.querySelectorAll('.header a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var y = targetY(a.getAttribute('href').slice(1));
      if (y === null) return;
      e.preventDefault();
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();

/* 2) 지금 보고 있는 섹션의 메뉴 표시 (.is-current) */
(function () {
  var links = document.querySelectorAll('.gnb a[href^="#"]');
  var items = Array.prototype.map.call(links, function (a) {
    return { link: a, section: document.getElementById(a.getAttribute('href').slice(1)) };
  }).filter(function (it) { return it.section; });
  if (!items.length) return;
  var ticking = false;

  function update() {
    ticking = false;
    var line = window.innerHeight * 0.4; // 화면 40% 높이에 걸친 섹션이 "지금 보는 섹션"
    var current = null;
    items.forEach(function (it) {
      var r = it.section.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) current = it;
    });
    items.forEach(function (it) {
      it.link.classList.toggle('is-current', it === current);
      if (it === current) it.link.setAttribute('aria-current', 'true');
      else it.link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* 위로 가기 : 히어로(화면 60%)를 지나면 나타나고, 누르면 맨 위로 부드럽게 이동 */
(function () {
  var btn = document.querySelector('.to-top');
  if (!btn) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;

  function update() {
    ticking = false;
    btn.classList.toggle('is-show', window.scrollY > window.innerHeight * 0.6);
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();

  btn.addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    btn.blur();
  });
})();

/* 3) 푸터가 화면에 30% 이상 들어오면 헤더 숨김, 다시 올라가면 보임 */
(function () {
  var header = document.querySelector('.header');
  var footer = document.querySelector('.footer');
  if (!header || !footer || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    header.classList.toggle('is-hidden', entries[0].isIntersecting);
  }, { threshold: 0.3 }).observe(footer);
})();

/* ===== Section 6 : Footer 물결 (WebGL, jQuery 없이) — hilowave 방식 ===== */
/* hilowave 첫 화면(Unicorn Studio waterRipple)과 같은 구성:
   1) 물 높이 시뮬레이션: 마우스가 지나간 선을 따라 물을 밀고, 강한 감쇠로 금방 잦아듦(긴 고리 X, 액체 같은 흔적)
   2) 물 표면 기울기(노멀)를 구한 뒤 가로·세로로 두 번 흐리게 → 부드러운 굴곡
   3) 굴절(굴절률 1.333) + 색 번짐(빨강·파랑 분리) + 작은 반짝임으로 장면을 그림
   장면 = 배경(그라데이션) + LEEDAYE·문구(글자도 물결에 휨). 글자 레이어는 마우스를 살짝 따라옴.
   실제 글자(DOM)는 화면 읽기용으로 남겨 두고 투명하게 숨김. WebGL2가 안 되면 원래 화면 그대로 */
(function () {
  var footer = document.querySelector('.footer');
  var canvas = footer && footer.querySelector('.footer-water');
  var txtEl = footer && footer.querySelector('.footer-txt');
  var logoEl = footer && footer.querySelector('.footer-logo');
  if (!footer || !canvas || !txtEl || !logoEl) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var gl = canvas.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return;

  // ---------- 조절값 (hilowave 설정에서 가져온 값) ----------
  var DAMP = 0.917;         // 감쇠: mix(0.8, 0.999, 0.59). 작을수록 흔적이 빨리 사라짐
  var RADIUS = 0.025;       // 마우스가 미는 폭 (화면 높이 대비)
  var INTENSITY = 20;       // 마우스 속도 → 물 높이 배율
  var STRENGTH = 4.9;       // 표면 기울기 세기: mix(1, 7, 0.65)
  var REFRACT = 0.27;       // 굴절 이동량: mix(0.01, 0.4, 0.65)
  var TRACK = 0.012;        // 글자가 마우스를 따라오는 정도 (화면 대비)
  var SIM_SCALE = 1 / 3;    // 물 계산 해상도 (화면 대비)

  var css = getComputedStyle(document.documentElement);
  function token(name, fallback) { return css.getPropertyValue(name).trim() || fallback; }

  // ---------- 셰이더 ----------
  var HEAD = '#version 300 es\nprecision highp float;\nin vec2 vUv; out vec4 o;\nconst float PI = 3.141592653589793;\n';
  var VERT = '#version 300 es\nin vec2 aPos; out vec2 vUv;\nvoid main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }';

  // 1) 물 높이 + 마우스 선분으로 밀기
  var SIM = HEAD +
    'uniform sampler2D uState; uniform vec2 uTexel; uniform vec2 uAspect;\n' +
    'uniform vec2 uMouse; uniform vec2 uPrev; uniform float uSpeed; uniform float uRadius; uniform float uDamp; uniform float uIntensity;\n' +
    'void main(){\n' +
    '  vec4 d = texture(uState, vUv); float h = d.r; float v = d.g;\n' +
    '  vec2 s = uTexel * 2.0;\n' +
    '  float avg = (texture(uState, vUv + vec2(s.x, 0.0)).r + texture(uState, vUv - vec2(s.x, 0.0)).r +\n' +
    '               texture(uState, vUv + vec2(0.0, s.y)).r + texture(uState, vUv - vec2(0.0, s.y)).r) * 0.25;\n' +
    '  v += avg - h; v *= uDamp; h += v; h *= uDamp;\n' +
    '  if (uSpeed > 0.0001) {\n' +
    '    vec2 p = vUv * uAspect, a = uPrev * uAspect, b = uMouse * uAspect, ab = b - a;\n' +
    '    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-8), 0.0, 1.0);\n' +
    '    float dist = length(p - (a + ab * t));\n' +
    '    if (dist < uRadius) h += cos(dist / uRadius * PI * 0.5) * uSpeed * uIntensity;\n' +
    '  }\n' +
    '  o = vec4(clamp(h, -3.0, 3.0), v, 0.0, 1.0);\n' +
    '}';

  // 2) 표면 기울기(노멀)
  var NORMAL = HEAD +
    'uniform sampler2D uState; uniform vec2 uTexel; uniform float uStrength;\n' +
    'void main(){\n' +
    '  vec2 s = uTexel * 1.5;\n' +
    '  float l = texture(uState, vUv - vec2(s.x, 0.0)).r, r = texture(uState, vUv + vec2(s.x, 0.0)).r;\n' +
    '  float t = texture(uState, vUv - vec2(0.0, s.y)).r, b = texture(uState, vUv + vec2(0.0, s.y)).r;\n' +
    '  o = vec4(normalize(vec3((r - l) * uStrength, -(b - t) * uStrength, -1.0)), 1.0);\n' +
    '}';

  // 3) 가우시안 흐림 (hilowave와 같은 가중치·거리)
  var BLUR = HEAD +
    'uniform sampler2D uTex; uniform vec2 uDir;\n' +
    'const float W[12] = float[12](0.7978845608, 0.7951189325, 0.7868794322, 0.7733362336, 0.7547664554, 0.7315447328,\n' +
    '                              0.7041306535, 0.6730536455, 0.6388960110, 0.6022748643, 0.5638237508, 0.5241747062);\n' +
    'void main(){\n' +
    '  vec4 c = texture(uTex, vUv) * W[0]; float tw = W[0];\n' +
    '  for (int i = 1; i <= 11; i++) {\n' +
    '    float off = 0.01 * float(i) / 11.0;\n' +
    '    c += (texture(uTex, vUv + off * uDir) + texture(uTex, vUv - off * uDir)) * W[i];\n' +
    '    tw += W[i] * 2.0;\n' +
    '  }\n' +
    '  o = c / tw;\n' +
    '}';

  // 4) 굴절 + 색 번짐 + 빛/그림자 (평평한 물일 때 값은 빼서 원래 색은 그대로)
  var RENDER = HEAD +
    'uniform sampler2D uN; uniform sampler2D uBg; uniform sampler2D uText; uniform vec2 uParallax; uniform float uRefract;\n' +
    'vec3 scene(vec2 uv){ vec3 c = texture(uBg, uv).rgb; float a = texture(uText, uv - uParallax).a; return mix(c, vec3(1.0), a); }\n' +
    'float light(vec3 N, vec2 uv){\n' +
    '  vec3 wp = vec3(uv * 2.0 - 1.0, 0.0);\n' +
    '  vec3 L = normalize(vec3(2.0, 2.0, 3.0) - wp); vec3 V = normalize(vec3(0.0, 0.0, 2.0) - wp);\n' +
    '  float diff = max(dot(N, L), 0.0); float spec = pow(max(dot(V, reflect(-L, N)), 0.0), 128.0) * 2.4;\n' +
    '  return (diff + spec) * 0.43;\n' +
    '}\n' +
    'float shade(vec3 N, vec2 uv){ vec3 wp = vec3(uv * 2.0 - 1.0, 0.0); return mix(1.0, dot(N, normalize(vec3(2.0, -2.0, 3.0) - wp)) + 1.0, 0.43); }\n' +
    'void main(){\n' +
    '  vec3 flat_ = vec3(0.0, 0.0, -1.0);\n' +
    '  vec3 n = normalize(texture(uN, vUv).rgb);\n' +
    '  vec2 ruv = vUv + refract(vec3(0.0, 0.0, 1.0), n, 1.0 / 1.333).xy * uRefract;\n' +
    '  vec3 rn = normalize(texture(uN, ruv).rgb);\n' +
    '  vec2 ca = (ruv - vUv) * 0.05;\n' +
    '  vec3 col = scene(ruv); col.r = scene(ruv - ca).r; col.b = scene(ruv + ca).b;\n' +
    '  col += (light(rn, ruv) - light(flat_, ruv)) + (shade(n, vUv) - shade(flat_, vUv));\n' +
    '  o = vec4(col, 1.0);\n' +
    '}';

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  function program(frag, names) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {};
    names.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return { p: p, u: u };
  }

  var P = {};
  try {
    P.sim = program(SIM, ['uState', 'uTexel', 'uAspect', 'uMouse', 'uPrev', 'uSpeed', 'uRadius', 'uDamp', 'uIntensity']);
    P.normal = program(NORMAL, ['uState', 'uTexel', 'uStrength']);
    P.blur = program(BLUR, ['uTex', 'uDir']);
    P.render = program(RENDER, ['uN', 'uBg', 'uText', 'uParallax', 'uRefract']);
  } catch (e) { return; }

  var quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // ---------- 텍스처 ----------
  function floatTarget(w, h) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    texParams(gl.LINEAR);
    var fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex: t, fb: fb };
  }
  function texParams(filter) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function uploadCanvas(tex, c) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    texParams(gl.LINEAR);
  }

  function hexToRgb(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
    var n = parseInt(hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) { return a.map(function (v, i) { return Math.round(v * (1 - t) + b[i] * t); }); }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  // 배경: CSS와 같은 그라데이션 + 아래쪽 은은한 빛 번짐. 윗부분은 Contact 바닥 색과 이어지게 순수 블루
  function drawBg(w, h) {
    // CSS 푸터와 같은 색: --water-deep(파우더 블루 72% + 그래스 그린, 그 위에 글자색 12%) → 조금 더 깊게
    var blue = hexToRgb(token('--sub3', '#8fb3c7'));
    var point = hexToRgb(token('--point', '#4f8a3c'));
    var ink = hexToRgb(token('--text', '#21281a'));
    var glow = hexToRgb(token('--sub2', '#eaf2de'));    // 번짐: 민트 크림
    var top = mix(mix(blue, point, 0.28), ink, 0.12), bottom = mix(top, ink, 0.10);
    var white = [255, 255, 255];
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, rgba(top, 1));
    g.addColorStop(1, rgba(bottom, 1));
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // 물속에 빛이 비치는 듯한 맑은 번짐
    [[0.18, 0.5, 0.42, glow, 0.22], [0.8, 0.6, 0.38, glow, 0.18], [0.5, 0.8, 0.5, white, 0.06]].forEach(function (b) {
      var rg = x.createRadialGradient(b[0] * w, b[1] * h, 0, b[0] * w, b[1] * h, b[2] * w);
      rg.addColorStop(0, rgba(b[3], b[4])); rg.addColorStop(1, rgba(b[3], 0));
      x.fillStyle = rg; x.fillRect(0, 0, w, h);
    });
    // 윗부분 35%는 Contact 바닥 색과 똑같이 → 경계 없이 이어짐
    var t = x.createLinearGradient(0, 0, 0, h * 0.35);
    t.addColorStop(0, rgba(top, 1)); t.addColorStop(1, rgba(top, 0));
    x.fillStyle = t; x.fillRect(0, 0, w, h * 0.35);
    return c;
  }

  // 글자: 실제 DOM 글자와 같은 자리·크기·폰트로 그림
  function drawText(w, h, scale) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d');
    x.scale(scale, scale);
    x.fillStyle = 'white';
    x.textAlign = 'left';
    x.textBaseline = 'alphabetic';
    var fr = footer.getBoundingClientRect();
    var center = w / scale / 2;   // LEEDAYE를 잉크 기준으로 맞출 화면 가운데
    [txtEl, logoEl].forEach(function (el) {
      var cs = getComputedStyle(el);
      var size = parseFloat(cs.fontSize);
      var text = el.textContent.trim();
      x.font = cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily;
      var m = x.measureText(text);
      var r = el.getBoundingClientRect();
      // 가로: 문구는 CSS처럼 왼쪽 정렬, LEEDAYE는 글자 잉크의 가운데가 정확히 화면 가운데 오도록
      var left = el === txtEl
        ? r.left - fr.left
        : center - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
      // 세로: CSS 줄 상자 안에서의 기준선 위치와 똑같이
      var asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      var lineH = parseFloat(cs.lineHeight) || size;
      var baseline = (r.top - fr.top) + (lineH - (asc + desc)) / 2 + asc;
      x.fillText(text, left, baseline);
    });
    return c;
  }

  // ---------- 준비 ----------
  var W, H, simW, simH, aspect, state = [], read = 0, nA, nB, bgTex, textTex;

  function setup() {
    W = footer.clientWidth; H = footer.clientHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    aspect = W / H;
    simW = Math.max(2, Math.round(W * SIM_SCALE)); simH = Math.max(2, Math.round(H * SIM_SCALE));
    [state[0], state[1], nA, nB].forEach(function (t) { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); } });
    state = [floatTarget(simW, simH), floatTarget(simW, simH)]; read = 0;
    nA = floatTarget(simW, simH); nB = floatTarget(simW, simH);
    if (!bgTex) bgTex = gl.createTexture();
    if (!textTex) textTex = gl.createTexture();
    uploadCanvas(bgTex, drawBg(W, H));
    uploadCanvas(textTex, drawText(canvas.width, canvas.height, dpr));
  }

  function use(prog, target, w, h) {
    gl.useProgram(prog.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, w, h);
  }
  function bind(unit, tex, loc) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(loc, unit);
  }

  // ---------- 마우스 ----------
  var mouse = null, prev = null, track = [0, 0], trackTarget = [0, 0];
  function toUv(e) {
    var r = footer.getBoundingClientRect();
    return [(e.clientX - r.left) / W, 1 - (e.clientY - r.top) / H];
  }
  footer.addEventListener('pointermove', function (e) {
    mouse = toUv(e);
    if (!prev) prev = mouse.slice();
    trackTarget = [(mouse[0] - 0.5) * TRACK * 2, (mouse[1] - 0.5) * TRACK * 2];
  });
  footer.addEventListener('pointerleave', function () { mouse = prev = null; trackTarget = [0, 0]; });

  function frame() {
    if (!visible) { running = false; return; }
    var speed = 0, m = mouse || [0, 0], pm = prev || m;
    if (mouse && prev) speed = Math.hypot((m[0] - pm[0]) * aspect, m[1] - pm[1]);

    // 1) 물 계산
    use(P.sim, state[1 - read], simW, simH);
    bind(0, state[read].tex, P.sim.u.uState);
    gl.uniform2f(P.sim.u.uTexel, 1 / simW, 1 / simH);
    gl.uniform2f(P.sim.u.uAspect, aspect, 1);
    gl.uniform2f(P.sim.u.uMouse, m[0], m[1]);
    gl.uniform2f(P.sim.u.uPrev, pm[0], pm[1]);
    gl.uniform1f(P.sim.u.uSpeed, Math.min(speed, 0.05));
    gl.uniform1f(P.sim.u.uRadius, RADIUS);
    gl.uniform1f(P.sim.u.uDamp, DAMP);
    gl.uniform1f(P.sim.u.uIntensity, INTENSITY);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    read = 1 - read;
    if (mouse) prev = mouse.slice();

    // 2) 노멀 → 3) 가로·세로 흐림
    use(P.normal, nA, simW, simH);
    bind(0, state[read].tex, P.normal.u.uState);
    gl.uniform2f(P.normal.u.uTexel, 1 / simW, 1 / simH);
    gl.uniform1f(P.normal.u.uStrength, STRENGTH);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    use(P.blur, nB, simW, simH);
    bind(0, nA.tex, P.blur.u.uTex);
    gl.uniform2f(P.blur.u.uDir, 1, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    use(P.blur, nA, simW, simH);
    bind(0, nB.tex, P.blur.u.uTex);
    gl.uniform2f(P.blur.u.uDir, 0, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // 4) 화면에 그리기 (글자는 마우스를 살짝 따라옴, 부드럽게)
    track[0] += (trackTarget[0] - track[0]) * 0.06;
    track[1] += (trackTarget[1] - track[1]) * 0.06;
    use(P.render, null, canvas.width, canvas.height);
    bind(0, nA.tex, P.render.u.uN);
    bind(1, bgTex, P.render.u.uBg);
    bind(2, textTex, P.render.u.uText);
    gl.uniform2f(P.render.u.uParallax, track[0], track[1]);
    gl.uniform1f(P.render.u.uRefract, REFRACT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    requestAnimationFrame(frame);
  }

  var visible = false, running = false;
  function start() {
    if (running || !visible) return;
    running = true;
    requestAnimationFrame(frame);
  }

  // 웹폰트(Righteous·Pretendard)가 다 받아진 뒤에 글자를 그림
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    try {
      setup();
      visible = true; frame(); visible = false; running = false;   // 첫 장면을 한 번 그려 둠
      if (gl.getError() !== gl.NO_ERROR) return;
      footer.classList.add('has-water');
    } catch (e) { return; }

    var timer;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { setup(); }, 150);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }).observe(footer);
    } else { visible = true; start(); }
  });
})();
