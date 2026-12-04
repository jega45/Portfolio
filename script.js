(() => {
  const roles = ['Java Full-Stack Developer', 'Problem Solver', 'Web Application Builder'];
  const role = document.getElementById('typed-role');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.getElementById('nav-links');
  document.getElementById('year').textContent = new Date().getFullYear();
  let roleIndex = 0;
  let character = roles[0].length;
  let deleting = true;
  function typeRole() {
    const current = roles[roleIndex];
    character += deleting ? -1 : 1;
    role.textContent = current.slice(0, character);
    let delay = deleting ? 48 : 77;
    if (character <= 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 350;
    } else if (character >= roles[roleIndex].length) {
      deleting = true;
      delay = 1800;
    }
    window.setTimeout(typeRole, delay);
  }
  window.setTimeout(typeRole, 1800);

  const projectCards = document.querySelectorAll('.project-card');
  if ('IntersectionObserver' in window) {
    projectCards.forEach((card, index) => {
      card.classList.add('project-reveal');
      card.style.setProperty('--reveal-delay', `${(index % 2) * 110}ms`);
    });
    const cardObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    projectCards.forEach(card => cardObserver.observe(card));
  }
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('open', !expanded);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));

  function initCustomCursor() {
    if (!window.matchMedia('(pointer: fine) and (hover: hover)').matches) {
      return;
    }

    const trailCanvas = document.createElement('canvas');
    trailCanvas.className = 'cursor-trail';
    const ctx = trailCanvas.getContext('2d');

    const glow = document.createElement('div');
    const ring = document.createElement('div');
    const dot = document.createElement('div');
    glow.className = 'cursor-glow';
    ring.className = 'cursor-ring';
    dot.className = 'cursor-dot';

    [trailCanvas, glow, ring, dot].forEach(el => {
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    });

    const interactiveSelector = 'a, button, [role="button"], input, textarea, select, label, .project-card';
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tailLength = 24;
    const points = Array.from({ length: tailLength }, () => ({ x: 0, y: 0 }));

    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;
    let targetX = 0;
    let targetY = 0;
    let glowX = 0;
    let glowY = 0;
    let ringX = 0;
    let ringY = 0;
    let visible = false;
    let rafId = null;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      trailCanvas.width = Math.floor(viewportWidth * dpr);
      trailCanvas.height = Math.floor(viewportHeight * dpr);
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    function setPositions(x, y, gx, gy, rx, ry) {
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
    }

    function clearTrail() {
      if (ctx) {
        ctx.clearRect(0, 0, viewportWidth, viewportHeight);
      }
    }

    function tick() {
      const instant = reducedMotionQuery.matches;
      const glowEase = instant ? 1 : 0.14;
      const ringEase = instant ? 1 : 0.18;

      glowX += (targetX - glowX) * glowEase;
      glowY += (targetY - glowY) * glowEase;
      ringX += (targetX - ringX) * ringEase;
      ringY += (targetY - ringY) * ringEase;

      setPositions(targetX, targetY, glowX, glowY, ringX, ringY);

      let trailActive = false;
      if (ctx && !instant && visible) {
        clearTrail();
        points[0].x += (targetX - points[0].x) * 0.42;
        points[0].y += (targetY - points[0].y) * 0.42;
        for (let i = 1; i < tailLength; i++) {
          points[i].x += (points[i - 1].x - points[i].x) * 0.38;
          points[i].y += (points[i - 1].y - points[i].y) * 0.38;
        }

        for (let i = tailLength - 1; i >= 0; i--) {
          const t = 1 - i / tailLength;
          const dx = targetX - points[i].x;
          const dy = targetY - points[i].y;
          if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
            trailActive = true;
          }
          ctx.beginPath();
          ctx.arc(points[i].x, points[i].y, 1.5 + t * 5.5, 0, Math.PI * 2);
          const hue = 357 - i * 0.45;
          const lightness = 72 - i * 1.4;
          ctx.fillStyle = `hsla(${hue}, 82%, ${lightness}%, ${t * 0.65})`;
          ctx.fill();
        }
      } else {
        clearTrail();
      }

      const settled =
        !trailActive &&
        Math.abs(targetX - glowX) < 0.05 &&
        Math.abs(targetY - glowY) < 0.05 &&
        Math.abs(targetX - ringX) < 0.05 &&
        Math.abs(targetY - ringY) < 0.05;

      if (settled) {
        glowX = targetX;
        glowY = targetY;
        ringX = targetX;
        ringY = targetY;
        setPositions(targetX, targetY, glowX, glowY, ringX, ringY);
        clearTrail();
        rafId = null;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function scheduleTick() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function setVisibility(isVisible) {
      visible = isVisible;
      [trailCanvas, glow, ring, dot].forEach(el => el.classList.toggle('is-visible', isVisible));
      if (!isVisible) {
        clearTrail();
      }
    }

    function setHovering(isHovering) {
      ring.classList.toggle('is-hovering', isHovering);
      dot.classList.toggle('is-hovering', isHovering);
    }

    document.addEventListener('pointermove', event => {
      if (event.pointerType && event.pointerType !== 'mouse') {
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        document.documentElement.classList.add('has-custom-cursor');
        glowX = targetX;
        glowY = targetY;
        ringX = targetX;
        ringY = targetY;
        points.forEach(p => {
          p.x = targetX;
          p.y = targetY;
        });
        setPositions(targetX, targetY, glowX, glowY, ringX, ringY);
        setVisibility(true);
      }

      setHovering(Boolean(event.target && event.target.closest(interactiveSelector)));
      scheduleTick();
    }, { passive: true });

    document.addEventListener('pointerdown', event => {
      if (event.pointerType && event.pointerType !== 'mouse') {
        return;
      }
      ring.classList.add('is-pressed');
      dot.classList.add('is-pressed');
    });

    document.addEventListener('pointerup', () => {
      ring.classList.remove('is-pressed');
      dot.classList.remove('is-pressed');
    });

    document.documentElement.addEventListener('mouseleave', () => {
      setVisibility(false);
      setHovering(false);
    });

    window.addEventListener('blur', () => {
      setVisibility(false);
      setHovering(false);
      ring.classList.remove('is-pressed');
      dot.classList.remove('is-pressed');
    });

    document.querySelectorAll('.button, .nav-cta').forEach(el => {
      el.addEventListener('pointermove', event => {
        if ((event.pointerType && event.pointerType !== 'mouse') || reducedMotionQuery.matches) {
          return;
        }
        const rect = el.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        el.style.translate = `${dx * 0.22}px ${dy * 0.22}px`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.translate = '';
      });
    });
  }

  function initCounters() {
    const counters = Array.from(document.querySelectorAll('.stat-value[data-count]'));
    if (!counters.length) {
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function formatValue(el, value) {
      const decimals = Number(el.dataset.decimals || 0);
      const suffix = el.dataset.suffix || '';
      const formatted = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
      el.textContent = '';
      el.append(document.createTextNode(formatted));
      if (suffix) {
        const suffixEl = document.createElement('span');
        suffixEl.className = 'stat-suffix';
        suffixEl.textContent = suffix;
        el.append(suffixEl);
      }
    }

    function setBarProgress(item, percent) {
      if (item) {
        item.style.setProperty('--stat-fill', `${Math.max(0, Math.min(100, percent)).toFixed(1)}%`);
      }
    }

    function animateCounter(el, delayMs = 0) {
      if (el.dataset.counted === 'true') {
        return;
      }
      el.dataset.counted = 'true';

      const item = el.closest('.stat-item');
      const target = Number(el.dataset.count);
      const targetProgress = Number(el.dataset.progress || 100);

      if (!Number.isFinite(target) || reducedMotion) {
        formatValue(el, Number.isFinite(target) ? target : 0);
        setBarProgress(item, targetProgress);
        return;
      }

      const duration = 1250;

      function start() {
        const startTime = performance.now();

        function step(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 4);
          formatValue(el, target * eased);
          setBarProgress(item, targetProgress * eased);

          if (progress < 1) {
            window.requestAnimationFrame(step);
          } else {
            formatValue(el, target);
            setBarProgress(item, targetProgress);
          }
        }

        window.requestAnimationFrame(step);
      }

      formatValue(el, 0);
      setBarProgress(item, 0);
      if (delayMs > 0) {
        window.setTimeout(start, delayMs);
      } else {
        start();
      }
    }

    if (!('IntersectionObserver' in window) || reducedMotion) {
      counters.forEach(el => animateCounter(el));
      return;
    }

    counters.forEach(el => {
      formatValue(el, 0);
      setBarProgress(el.closest('.stat-item'), 0);
    });

    const statsTarget = document.querySelector('.stats-band') || document.querySelector('.stats-row');
    if (!statsTarget) {
      counters.forEach((el, index) => animateCounter(el, index * 90));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          counters.forEach((el, index) => animateCounter(el, index * 90));
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });

    observer.observe(statsTarget);
  }

  function initParallax() {
    const hero = document.querySelector('.hero');
    const siteBackdrop = document.querySelector('.site-backdrop');
    const heroLayers = [
      { el: document.querySelector('.art-halo'), speed: 0.16 },
      { el: document.querySelector('.ring-one'), speed: 0.11 },
      { el: document.querySelector('.ring-two'), speed: 0.2 },
      { el: document.querySelector('.art-kanji'), speed: 0.13 },
    ].filter(item => item.el);
    const projectVisuals = Array.from(document.querySelectorAll('.project-visual'));

    if (!hero && !siteBackdrop && !heroLayers.length && !projectVisuals.length) {
      return;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let ticking = false;

    function resetParallax() {
      if (hero) {
        hero.style.removeProperty('--hero-parallax-y');
      }
      if (siteBackdrop) {
        siteBackdrop.style.removeProperty('--bg-scroll-y');
      }
      heroLayers.forEach(({ el }) => el.style.removeProperty('--parallax-y'));
      projectVisuals.forEach(el => el.style.removeProperty('--visual-parallax-y'));
    }

    function updateParallax() {
      ticking = false;

      if (reducedMotionQuery.matches) {
        resetParallax();
        return;
      }

      const scrollY = window.scrollY || window.pageYOffset || 0;
      const viewportHeight = window.innerHeight || 800;

      if (siteBackdrop) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewportHeight);
        const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
        siteBackdrop.style.setProperty('--bg-scroll-y', `${(-progress * 44).toFixed(1)}px`);
      }

      if (hero) {
        const heroLimit = Math.max(hero.offsetHeight, viewportHeight);
        if (scrollY <= heroLimit + 120) {
          const heroOffset = Math.min(Math.max(scrollY * 0.28, 0), 180);
          hero.style.setProperty('--hero-parallax-y', `${heroOffset.toFixed(1)}px`);
          heroLayers.forEach(({ el, speed }) => {
            const offset = Math.min(Math.max(scrollY * speed, 0), 140);
            el.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
          });
        }
      }

      if (projectVisuals.length) {
        const viewportMid = viewportHeight / 2;
        const measurements = projectVisuals.map(el => ({
          el,
          rect: el.getBoundingClientRect(),
        }));

        measurements.forEach(({ el, rect }) => {
          if (rect.bottom < -60 || rect.top > viewportHeight + 60) {
            return;
          }
          const elementMid = rect.top + rect.height / 2;
          const delta = (viewportMid - elementMid) * 0.06;
          const clamped = Math.max(-24, Math.min(24, delta));
          el.style.setProperty('--visual-parallax-y', `${clamped.toFixed(1)}px`);
        });
      }
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', requestUpdate);
    }

    updateParallax();
  }

  function initClickSplatter() {
    const canvas = document.createElement('canvas');
    canvas.className = 'click-splatter';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    document.body.appendChild(canvas);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const palette = ['#d52d37', '#b51d28', '#8e1d27', '#ff545e', '#691019'];

    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = [];
    let blobs = [];
    let rafId = null;
    let lastTime = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    function spawnSplatter(x, y) {
      const blobCount = 6;
      for (let i = 0; i < blobCount; i++) {
        const angle = (Math.PI * 2 * i) / blobCount + (Math.random() - 0.5) * 0.6;
        const dist = Math.random() * 7;
        blobs.push({
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          radius: 3 + Math.random() * 4,
          targetRadius: 10 + Math.random() * 14,
          alpha: 0.72 + Math.random() * 0.18,
          decay: 0.016 + Math.random() * 0.008,
          color: i % 2 === 0 ? '#b51d28' : '#8e1d27',
        });
      }

      const dropCount = 20;
      for (let i = 0; i < dropCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const isMist = i >= 14;
        const speed = isMist ? 4.5 + Math.random() * 6.5 : 2 + Math.random() * 7.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (isMist ? 0.4 : 0.7),
          radius: isMist ? 1.1 + Math.random() * 1.4 : 2 + Math.random() * 3.8,
          drag: isMist ? 0.9 : 0.89 + Math.random() * 0.04,
          gravity: isMist ? 0.06 : 0.11 + Math.random() * 0.06,
          alpha: isMist ? 0.85 : 0.92,
          decay: isMist ? 0.022 + Math.random() * 0.012 : 0.014 + Math.random() * 0.01,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }

      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      blobs = blobs.filter(blob => {
        blob.radius += (blob.targetRadius - blob.radius) * Math.min(1, 0.22 * dt);
        blob.alpha -= blob.decay * dt;
        if (blob.alpha <= 0.01) {
          return false;
        }
        ctx.save();
        ctx.globalAlpha = blob.alpha;
        ctx.fillStyle = blob.color;
        ctx.beginPath();
        ctx.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      });

      particles = particles.filter(p => {
        const dragFactor = Math.pow(p.drag, dt);
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0.01) {
          return false;
        }

        const speed = Math.hypot(p.vx, p.vy);
        const angle = Math.atan2(p.vy, p.vx);
        const stretch = 1 + Math.min(speed * 0.24, 2.2);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(angle);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * stretch, p.radius * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      });

      if (blobs.length || particles.length) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafId = null;
      }
    }

    let lastTouchTime = 0;

    document.addEventListener('pointerdown', event => {
      if (reducedMotionQuery.matches || event.pointerType === 'mouse') {
        return;
      }
      lastTouchTime = performance.now();
      spawnSplatter(event.clientX, event.clientY);
    }, { passive: true });

    document.addEventListener('click', event => {
      if (reducedMotionQuery.matches) {
        return;
      }
      if (event.detail === 0 && event.clientX === 0 && event.clientY === 0) {
        return;
      }
      // Avoid double splatter when a touch tap already triggered pointerdown
      if (performance.now() - lastTouchTime < 450) {
        return;
      }
      spawnSplatter(event.clientX, event.clientY);
    });
  }

  function initLaunchPreloader() {
    const preloader = document.getElementById('sitePreloader');
    const counterEl = document.getElementById('sitePreloaderCounter');
    const itachiEl = document.getElementById('itachiLoaderChar');
    const canvas = document.getElementById('itachiCrowCanvas');

    if (!preloader || !counterEl || !itachiEl || !canvas) {
      document.documentElement.classList.remove('is-loading');
      return;
    }

    const ctx = canvas.getContext('2d');
    const MIN_DURATION_MS = 2500;
    const DISPERSE_DURATION_MS = 460;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pageLoaded = document.readyState === 'complete';
    window.addEventListener('load', () => {
      pageLoaded = true;
    });

    let particles = [];
    let particleRaf = null;
    let ambientTimer = null;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    function getCharacterBox() {
      const rect = itachiEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return rect;
      }
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      return { left: cx - 80, right: cx + 80, top: cy - 160, bottom: cy + 160, width: 160, height: 320 };
    }

    function spawnFeather(x, y, burst) {
      const angle = burst ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = burst ? 2.5 + Math.random() * 6.5 : 0.4 + Math.random() * 1.1;
      particles.push({
        type: 'feather',
        x,
        y,
        vx: Math.cos(angle) * speed + (burst ? 0 : (Math.random() - 0.5) * 0.5),
        vy: Math.sin(angle) * speed + (burst ? -0.8 : 0.45 + Math.random() * 0.6),
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * (burst ? 0.14 : 0.04),
        scale: burst ? 0.65 + Math.random() * 0.85 : 0.55 + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.92,
        life: 0,
        maxLife: burst ? 48 + Math.random() * 30 : 120 + Math.random() * 60,
      });
    }

    function spawnCrow(x, y) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.65;
      const speed = 4.2 + Math.random() * 6.8;
      particles.push({
        type: 'crow',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        scale: 0.6 + Math.random() * 0.8,
        flapPhase: Math.random() * Math.PI * 2,
        flapSpeed: 0.28 + Math.random() * 0.18,
        alpha: 0.98,
        life: 0,
        maxLife: 46 + Math.random() * 24,
      });
    }

    function drawFeather(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(p.scale, p.scale);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = '#080608';
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.48)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(6, -6, 5, 6, 0, 14);
      ctx.bezierCurveTo(-4, 6, -5, -6, 0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(0, 12);
      ctx.stroke();
      ctx.restore();
    }

    function drawCrow(p) {
      const wingLift = Math.sin(p.flapPhase) * 12;
      const dir = p.vx >= 0 ? 1 : -1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(dir * p.scale, p.scale);
      ctx.rotate(Math.atan2(p.vy, Math.abs(p.vx)) * 0.35);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = '#050406';
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-18, -2 + wingLift);
      ctx.quadraticCurveTo(-8, -14 - wingLift * 0.3, 0, -4);
      ctx.quadraticCurveTo(8, -13 + wingLift * 0.6, 17, -6 - wingLift * 0.5);
      ctx.quadraticCurveTo(9, 1, 13, 4);
      ctx.lineTo(18, 5);
      ctx.lineTo(11, 7);
      ctx.quadraticCurveTo(2, 9, -8, 6);
      ctx.lineTo(-16, 10);
      ctx.lineTo(-11, 4);
      ctx.quadraticCurveTo(-15, 1, -18, -2 + wingLift);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function renderParticles() {
      if (!ctx) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter(p => {
        p.life += 1;
        if (p.life >= p.maxLife) return false;
        const progress = p.life / p.maxLife;
        if (p.type === 'feather') {
          p.swayPhase += 0.06;
          p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.rotation += p.vr;
          p.alpha = progress > 0.65 ? (1 - progress) / 0.35 : 0.92;
          drawFeather(p);
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vy -= 0.06;
          p.flapPhase += p.flapSpeed;
          p.alpha = progress > 0.6 ? (1 - progress) / 0.4 : 0.98;
          drawCrow(p);
        }
        return true;
      });

      if (particles.length > 0 || document.documentElement.classList.contains('is-loading')) {
        particleRaf = window.requestAnimationFrame(renderParticles);
      } else {
        particleRaf = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }

    function triggerCrowDispersion() {
      if (prefersReducedMotion || !ctx) return;
      const box = getCharacterBox();
      for (let i = 0; i < 18; i++) {
        spawnCrow(box.left + Math.random() * box.width, box.top + Math.random() * box.height * 0.85);
      }
      for (let i = 0; i < 28; i++) {
        spawnFeather(box.left + Math.random() * box.width, box.top + Math.random() * box.height * 0.9, true);
      }
    }

    function formatCounter(value) {
      const clamped = Math.max(0, Math.min(100, Math.round(value)));
      return clamped < 10 ? '0' + clamped : String(clamped);
    }

    if (!prefersReducedMotion && ctx) {
      particleRaf = window.requestAnimationFrame(renderParticles);
      const initialBox = getCharacterBox();
      for (let i = 0; i < 4; i++) {
        spawnFeather(
          initialBox.left + Math.random() * initialBox.width,
          initialBox.top + Math.random() * initialBox.height * 0.7,
          false
        );
      }
      ambientTimer = window.setInterval(() => {
        if (preloader.classList.contains('is-dispersing')) return;
        const box = getCharacterBox();
        spawnFeather(
          box.left + (Math.random() - 0.1) * box.width * 1.2,
          box.top + Math.random() * box.height * 0.65,
          false
        );
      }, 340);
    }

    const startTime = performance.now();
    let currentProgress = 0;

    function tick(now) {
      const elapsed = now - startTime;
      const timeRatio = Math.min(1, elapsed / MIN_DURATION_MS);
      const isReady = pageLoaded && timeRatio >= 1;
      const targetProgress = isReady
        ? 100
        : Math.min(92, (1 - Math.pow(1 - timeRatio, 2.2)) * 92);

      currentProgress += (targetProgress - currentProgress) * 0.14;
      if (targetProgress === 100 && currentProgress > 99.4) {
        currentProgress = 100;
      }

      const displayValue = Math.round(currentProgress);
      counterEl.textContent = formatCounter(displayValue);
      preloader.setAttribute('aria-valuenow', String(displayValue));

      if (displayValue < 100) {
        window.requestAnimationFrame(tick);
      } else {
        if (ambientTimer) {
          window.clearInterval(ambientTimer);
          ambientTimer = null;
        }
        preloader.classList.add('is-dispersing');
        triggerCrowDispersion();
        window.setTimeout(() => {
          preloader.classList.add('is-done');
          preloader.setAttribute('aria-hidden', 'true');
          document.documentElement.classList.remove('is-loading');
        }, prefersReducedMotion ? 120 : DISPERSE_DURATION_MS);
      }
    }

    window.requestAnimationFrame(tick);
  }

  function initTimelineScroll() {
    const timeline = document.querySelector('.timeline');
    if (!timeline) {
      return;
    }

    const items = Array.from(timeline.querySelectorAll('article'));
    if (!items.length) {
      return;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    items.forEach((item, index) => {
      item.classList.add('timeline-item');
      item.style.setProperty('--timeline-delay', `${index * 70}ms`);
    });

    if (reducedMotionQuery.matches) {
      timeline.style.setProperty('--timeline-progress', '1');
      items.forEach(item => item.classList.add('is-visible', 'is-active'));
      return;
    }

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -16px 0px' });

      items.forEach(item => revealObserver.observe(item));
    } else {
      items.forEach(item => item.classList.add('is-visible'));
    }

    let rafPending = false;

    function updateTimelineProgress() {
      rafPending = false;
      const rect = timeline.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 800;
      const triggerY = viewportHeight * 0.72;
      const filledPx = triggerY - rect.top;
      const progress = rect.height > 0 ? Math.max(0, Math.min(1, filledPx / rect.height)) : 0;

      timeline.style.setProperty('--timeline-progress', progress.toFixed(4));

      items.forEach(item => {
        const itemRect = item.getBoundingClientRect();
        const dotY = itemRect.top + 28;
        item.classList.toggle('is-active', dotY <= triggerY);
        if (itemRect.top <= viewportHeight * 0.92) {
          item.classList.add('is-visible');
        }
      });
    }

    function requestTimelineUpdate() {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateTimelineProgress);
      }
    }

    window.addEventListener('scroll', requestTimelineUpdate, { passive: true });
    window.addEventListener('resize', requestTimelineUpdate, { passive: true });
    updateTimelineProgress();
  }

  initLaunchPreloader();
  initCounters();
  initParallax();
  initTimelineScroll();
  initCustomCursor();
  initClickSplatter();
})();
