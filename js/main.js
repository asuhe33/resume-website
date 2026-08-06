/* ============================================================
   夏子博 · AI Agent 开发者简历站 — 交互逻辑
   ============================================================ */
(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ==========================================================
     1. 粒子网络背景
     ========================================================== */
  function initParticles() {
    const canvas = document.getElementById("particleCanvas");
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    let width, height, particles = [];
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const COLORS = ["34,211,238", "167,139,250", "244,114,182"];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = rect.width * DPR;
      height = canvas.height = rect.height * DPR;
      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function createParticles() {
      const count = Math.min(Math.floor((width * height) / 16000), 90);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width / DPR,
        y: Math.random() * height / DPR,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 0.6,
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
        tw: Math.random() * Math.PI * 2
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width / DPR, height / DPR);

      // 连线
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            const alpha = (1 - dist / 130) * 0.35;
            ctx.strokeStyle = `rgba(${a.c},${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // 粒子
      for (const p of particles) {
        p.tw += 0.03;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width / DPR + 10;
        if (p.x > width / DPR + 10) p.x = -10;
        if (p.y < -10) p.y = height / DPR + 10;
        if (p.y > height / DPR + 10) p.y = -10;

        const glow = 0.55 + Math.sin(p.tw) * 0.25;
        ctx.fillStyle = `rgba(${p.c},${glow})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        createParticles();
      }, 200);
    });

    resize();
    createParticles();
    draw();
  }

  /* ==========================================================
     2. 打字机效果
     ========================================================== */
  function initTyped() {
    const el = document.getElementById("typedText");
    if (!el) return;

    const phrases = [
      "AI Agent 开发者",
      "多 Agent 系统工程师",
      "RAG 知识库构建者",
      "全栈工程师 (Python / Java)"
    ];
    let phraseIdx = 0, charIdx = 0, deleting = false;

    function tick() {
      const current = phrases[phraseIdx];
      if (!deleting) {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 2000);
          return;
        }
        setTimeout(tick, 70 + Math.random() * 60);
      } else {
        charIdx--;
        el.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          setTimeout(tick, 400);
          return;
        }
        setTimeout(tick, 40);
      }
    }

    setTimeout(tick, 800);
  }

  /* ==========================================================
     3. 导航栏：滚动样式 + 汉堡菜单 + 滚动高亮
     ========================================================== */
  function initNav() {
    const navbar = document.getElementById("navbar");
    const toggle = document.getElementById("navToggle");
    const links = document.getElementById("navLinks");
    const backTop = document.getElementById("backTop");

    function onScroll() {
      navbar.classList.toggle("scrolled", window.scrollY > 30);
      backTop.classList.toggle("show", window.scrollY > 500);
      updateActiveLink();
    }

    // 滚动高亮
    const sections = document.querySelectorAll("main section[id]");
    const navAnchors = document.querySelectorAll(".nav-link:not(.nav-cta)");

    function updateActiveLink() {
      const pos = window.scrollY + 120;
      let currentId = "";
      sections.forEach((sec) => {
        if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
          currentId = sec.id;
        }
      });
      navAnchors.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === "#" + currentId);
      });
    }

    // 汉堡菜单
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    links.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });

    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ==========================================================
     4. 滚动渐入动画（IntersectionObserver）
     ========================================================== */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((el, idx) => {
      el.style.setProperty("--delay", `${(idx % 4) * 0.08}s`);
      io.observe(el);
    });
  }

  /* ==========================================================
     5. 技能进度条动画
     ========================================================== */
  function initSkillBars() {
    const bars = document.querySelectorAll(".skill-bar");
    if (!bars.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const bar = entry.target;
          const fill = bar.querySelector(".skill-bar-fill");
          if (fill) fill.style.width = bar.dataset.level + "%";
          io.unobserve(bar);
        });
      },
      { threshold: 0.4 }
    );

    bars.forEach((bar) => io.observe(bar));
  }

  /* ==========================================================
     6. 数字计数器动画
     ========================================================== */
  function initCounters() {
    const counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;

    function animate(el) {
      const target = parseInt(el.dataset.count, 10);
      const duration = 1600;
      const start = performance.now();

      function frame(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => io.observe(el));
  }

  /* ==========================================================
     7. 项目卡片 3D 倾斜 + 光晕跟随
     ========================================================== */
  function initTilt() {
    if (prefersReducedMotion || window.matchMedia("(hover: none)").matches) return;

    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 10;
        const ry = (px - 0.5) * 10;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ==========================================================
     启动
     ========================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initParticles();
    initTyped();
    initNav();
    initReveal();
    initSkillBars();
    initCounters();
    initTilt();
  });
})();
