// ====== GSAP + Starfield Setup ======
window.addEventListener("DOMContentLoaded", () => {
  if (typeof gsap === "undefined") {
    console.warn("GSAP not loaded.");
    return;
  }

  // register ScrollTrigger plugin
  if (gsap && gsap.registerPlugin) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // 1) NAVBAR slide-in (from top) - use fromTo for reliable position
  gsap.fromTo(
    ".navbar",
    { y: -100, opacity: 0 },
    { y: 0, opacity: 1, duration: 1, ease: "power4.out" }
  );

  // 2) Buttons hover pulse (JS-triggered)
  const btns = document.querySelectorAll(".btn");
  btns.forEach((btn) => {
    btn.addEventListener("mouseenter", () => {
      gsap.to(btn, { scale: 1.07, duration: 0.22, ease: "power1.out" });
    });
    btn.addEventListener("mouseleave", () => {
      gsap.to(btn, { scale: 1, duration: 0.2, ease: "power1.out" });
    });
    btn.addEventListener("mousedown", () => {
      gsap.to(btn, { scale: 0.95, duration: 0.08 });
    });
    btn.addEventListener("mouseup", () => {
      gsap.to(btn, { scale: 1.02, duration: 0.12, ease: "power1.out" });
    });
  });

  // 3) Smooth scroll for anchors and [data-scroll]
  document.querySelectorAll('a[href^="#"], [data-scroll]').forEach((el) => {
    el.addEventListener("click", (ev) => {
      ev.preventDefault();
      const targetSelector = el.getAttribute("href") || el.dataset.scroll;
      if (!targetSelector) return;
      const target = document.querySelector(targetSelector);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // 4) Scroll-triggered section reveals
  gsap.utils.toArray(".section").forEach((sec) => {
    gsap.fromTo(
      sec,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: { trigger: sec, start: "top 80%", once: true },
      }
    );
  });

  // 5) Stagger cards in features
  gsap.utils.toArray("#features .card").forEach((card, i) => {
    gsap.fromTo(
      card,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: i * 0.12,
        ease: "power2.out",
        scrollTrigger: { trigger: "#features", start: "top 75%", once: true },
      }
    );
  });

  // 6) Floating orbs in story
  gsap.utils.toArray(".viz .orb").forEach((o, idx) => {
    gsap.to(o, {
      y: idx % 2 ? -14 : 14,
      x: idx % 2 ? 8 : -8,
      repeat: -1,
      yoyo: true,
      duration: 2.2 + idx * 0.4,
      ease: "sine.inOut",
    });
  });

  // 7) Planet bob
  gsap.to(".planet", {
    y: -10,
    repeat: -1,
    yoyo: true,
    duration: 3,
    ease: "sine.inOut",
  });

  // ===== Starfield canvas (robust, DPR-aware) =====
  (function starfieldModule() {
    const canvas = document.getElementById("starfield");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let stars = [];
    const numStars = Math.max(
      Math.floor((window.innerWidth * window.innerHeight) / 8000),
      120
    );

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    }

    function initStars() {
      stars = [];
      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.6 + 0.3,
          speed: Math.random() * 0.4 + 0.02,
          twinkle: Math.random() * Math.PI * 2,
          hue: 0, // keep white for simplicity; could vary
        });
      }
    }

    let last = performance.now();
    function frame(now) {
      const delta = (now - last) / 1000;
      last = now;
      // clear (semi transparent for subtle trail) or full clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      stars.forEach((s) => {
        // twinkle factor
        s.twinkle += delta * 2;
        const alpha = 0.4 + Math.sin(s.twinkle) * 0.6 * 0.5;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.arc(
          s.x / (window.devicePixelRatio || 1),
          s.y / (window.devicePixelRatio || 1),
          s.r,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // move slightly downward
        s.y += s.speed * (30 * delta); // scaled movement
        if (s.y > canvas.height) {
          s.y = 0;
          s.x = Math.random() * canvas.width;
        }
      });

      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(frame);
  })();
});
