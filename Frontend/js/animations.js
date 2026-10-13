/**
 * SMART PDS – High-End Awwwards/Codrops-Level Web Animations Module
 * Uses GSAP 3, ScrollTrigger, Lenis Smooth Scroll, Canvas Particles, and Magnetic Physics
 */

(function () {
  "use strict";

  // Check prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 768 || "ontouchstart" in window;

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Initialize Lenis Smooth Scroll
    initSmoothScroll();

    // 2. Cinematic Page Intro
    initCinematicIntro();

    // 3. Text Reveal Animation for "Welcome" and "Choose Login Type"
    initTextReveal();

    // 4. Background Canvas Particles (Floating UI Elements)
    if (!prefersReducedMotion && !isMobile) {
      initCanvasParticles();
    }

    // 5. Cursor Follow Glow & Button-Specific Glow States
    if (!isMobile && !prefersReducedMotion) {
      initCursorGlow();
    }

    // 6. Magnetic Login Buttons & 3D Tilt
    if (!isMobile && !prefersReducedMotion) {
      initMagneticAndTiltButtons();
    }

    // 7. Button Light Sweep Reflection
    initButtonLightSweep();

    // 8. Mouse Parallax on Hero Area
    if (!isMobile && !prefersReducedMotion) {
      initMouseParallax();
    }

    // 9. Contact Card ScrollTrigger Reveal & Cursor Spotlight
    initContactSection();

    // 10. Chatbot High-End Animations & Speech Bubble
    initChatbotPhysics();
  });

  /* ==========================================================================
     1. LENIS SMOOTH SCROLLING
     ========================================================================== */
  function initSmoothScroll() {
    if (typeof Lenis !== "undefined" && !prefersReducedMotion) {
      try {
        const lenis = new Lenis({
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          smoothTouch: false,
        });

        if (typeof ScrollTrigger !== "undefined") {
          lenis.on("scroll", ScrollTrigger.update);
          gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
          });
          gsap.ticker.lagSmoothing(0);
        }
      } catch (err) {
        console.warn("Lenis initialization skipped:", err);
      }
    }
  }

  /* ==========================================================================
     2. CINEMATIC PAGE INTRO
     ========================================================================== */
  function initCinematicIntro() {
    if (typeof gsap === "undefined" || prefersReducedMotion) {
      const overlay = document.getElementById("cinematic-overlay");
      if (overlay) overlay.style.display = "none";
      return;
    }

    const overlay = document.getElementById("cinematic-overlay");
    const header = document.querySelector("header");
    const newsTicker = document.getElementById("news-ticker-container") || document.getElementById("news-ticker");
    const mainContainer = document.querySelector(".container");

    const introTl = gsap.timeline({
      defaults: { ease: "expo.out" },
      onComplete: () => {
        if (overlay) overlay.remove();
      },
    });

    if (overlay) {
      introTl.to(overlay, {
        opacity: 0,
        duration: 1.2,
        delay: 0.1,
      });
    }

    if (header) {
      introTl.from(
        header,
        {
          y: -100,
          opacity: 0,
          duration: 1.1,
        },
        "-=0.9"
      );
    }

    if (newsTicker) {
      introTl.from(
        newsTicker,
        {
          y: -50,
          opacity: 0,
          duration: 0.9,
        },
        "-=0.8"
      );
    }

    if (mainContainer) {
      introTl.from(
        mainContainer,
        {
          opacity: 0,
          scale: 0.92,
          duration: 1.2,
          ease: "power3.out",
        },
        "-=0.8"
      );
    }
  }

  /* ==========================================================================
     3. TEXT REVEAL ANIMATION (Awwwards-style character/word reveal)
     ========================================================================== */
  function initTextReveal() {
    if (typeof gsap === "undefined" || prefersReducedMotion) return;

    const targets = [
      document.querySelector(".video-demo h2"),
      document.querySelector(".container h3[data-i18n='chooseLoginType']"),
    ];

    targets.forEach((heading) => {
      if (!heading) return;

      const rawText = heading.textContent.trim();
      if (!rawText) return;

      // Preserve data attribute for language changer
      heading.innerHTML = "";
      const words = rawText.split(" ");

      words.forEach((word, wIdx) => {
        const wordSpan = document.createElement("span");
        wordSpan.className = "reveal-text-line";
        wordSpan.style.marginRight = "0.3em";

        const chars = word.split("");
        chars.forEach((char) => {
          const charSpan = document.createElement("span");
          charSpan.className = "reveal-char";
          charSpan.textContent = char;
          wordSpan.appendChild(charSpan);
        });

        heading.appendChild(wordSpan);
      });

      const chars = heading.querySelectorAll(".reveal-char");
      gsap.to(chars, {
        opacity: 1,
        y: 0,
        clipPath: "inset(0% 0 0 0)",
        duration: 0.85,
        stagger: 0.04,
        ease: "power4.out",
        delay: 0.4,
      });
    });
  }

  /* ==========================================================================
     4. BACKGROUND CANVAS PARTICLES (15-25 Floating ambient particles)
     ========================================================================== */
  function initCanvasParticles() {
    const canvas = document.getElementById("particles-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const colors = [
      "rgba(59, 130, 246, 0.22)",  // Blue
      "rgba(245, 158, 11, 0.22)",  // Amber
      "rgba(16, 185, 129, 0.22)",  // Green
      "rgba(108, 77, 246, 0.22)",  // Violet
    ];

    const particles = [];
    const count = 22;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 5 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        pulseVal: Math.random() * Math.PI,
      });
    }

    let isVisible = true;
    document.addEventListener("visibilitychange", () => {
      isVisible = !document.hidden;
    });

    function render() {
      if (isVisible) {
        ctx.clearRect(0, 0, width, height);

        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.pulseVal += p.pulseSpeed;

          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;

          const currentRadius = p.radius + Math.sin(p.pulseVal) * 1.5;

          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, currentRadius), 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        });
      }
      requestAnimationFrame(render);
    }
    render();
  }

  /* ==========================================================================
     5. CURSOR FOLLOW GLOW & BUTTON-SPECIFIC GLOW STATES
     ========================================================================== */
  function initCursorGlow() {
    const glow = document.getElementById("cursor-glow");
    if (!glow || typeof gsap === "undefined") return;

    const quickX = gsap.quickTo(glow, "x", { duration: 0.35, ease: "power2.out" });
    const quickY = gsap.quickTo(glow, "y", { duration: 0.35, ease: "power2.out" });

    let isGlowVisible = false;

    window.addEventListener("mousemove", (e) => {
      quickX(e.clientX);
      quickY(e.clientY);

      if (!isGlowVisible) {
        gsap.to(glow, { opacity: 0.65, duration: 0.4 });
        isGlowVisible = true;
      }
    });

    window.addEventListener("mouseleave", () => {
      gsap.to(glow, { opacity: 0, duration: 0.4 });
      isGlowVisible = false;
    });

    // Custom Button Glow Colors
    const customerBtn = document.querySelector(".btn-customer");
    const adminBtn = document.querySelector(".btn-admin");
    const govBtn = document.querySelector(".btn-gov") || document.querySelector(".btn-group .btn:nth-child(3)");

    if (customerBtn) {
      customerBtn.addEventListener("mouseenter", () => {
        glow.style.background = "radial-gradient(circle, rgba(59, 130, 246, 0.45) 0%, rgba(99, 102, 241, 0) 70%)";
        gsap.to(glow, { scale: 1.35, opacity: 0.9, duration: 0.3 });
      });
      customerBtn.addEventListener("mouseleave", () => {
        glow.style.background = "radial-gradient(circle, rgba(79, 70, 229, 0.22) 0%, rgba(79, 70, 229, 0) 70%)";
        gsap.to(glow, { scale: 1.0, opacity: 0.65, duration: 0.3 });
      });
    }

    if (adminBtn) {
      adminBtn.addEventListener("mouseenter", () => {
        glow.style.background = "radial-gradient(circle, rgba(245, 158, 11, 0.5) 0%, rgba(217, 119, 6, 0) 70%)";
        gsap.to(glow, { scale: 1.35, opacity: 0.9, duration: 0.3 });
      });
      adminBtn.addEventListener("mouseleave", () => {
        glow.style.background = "radial-gradient(circle, rgba(79, 70, 229, 0.22) 0%, rgba(79, 70, 229, 0) 70%)";
        gsap.to(glow, { scale: 1.0, opacity: 0.65, duration: 0.3 });
      });
    }

    if (govBtn) {
      govBtn.addEventListener("mouseenter", () => {
        glow.style.background = "radial-gradient(circle, rgba(16, 185, 129, 0.5) 0%, rgba(5, 150, 105, 0) 70%)";
        gsap.to(glow, { scale: 1.35, opacity: 0.9, duration: 0.3 });
      });
      govBtn.addEventListener("mouseleave", () => {
        glow.style.background = "radial-gradient(circle, rgba(79, 70, 229, 0.22) 0%, rgba(79, 70, 229, 0) 70%)";
        gsap.to(glow, { scale: 1.0, opacity: 0.65, duration: 0.3 });
      });
    }
  }

  /* ==========================================================================
     6. MAGNETIC LOGIN BUTTONS & 3D TILT PHYSICS
     ========================================================================== */
  function initMagneticAndTiltButtons() {
    if (typeof gsap === "undefined") return;

    const buttons = document.querySelectorAll(".btn-group .btn");

    buttons.forEach((btn) => {
      const qX = gsap.quickTo(btn, "x", { duration: 0.3, ease: "power2.out" });
      const qY = gsap.quickTo(btn, "y", { duration: 0.3, ease: "power2.out" });
      const qRotX = gsap.quickTo(btn, "rotateX", { duration: 0.3, ease: "power2.out" });
      const qRotY = gsap.quickTo(btn, "rotateY", { duration: 0.3, ease: "power2.out" });

      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;

        // Magnetic Pull: max 10px
        const moveX = (relX / (rect.width / 2)) * 10;
        const moveY = (relY / (rect.height / 2)) * 10;

        // 3D Tilt: max rotateX: 4deg, rotateY: 6deg
        const rotX = -(relY / (rect.height / 2)) * 4;
        const rotY = (relX / (rect.width / 2)) * 6;

        qX(moveX);
        qY(moveY);
        qRotX(rotX);
        qRotY(rotY);
      });

      btn.addEventListener("mouseleave", () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          duration: 0.7,
          ease: "elastic.out(1, 0.4)",
        });
      });
    });
  }

  /* ==========================================================================
     7. BUTTON LIGHT SWEEP REFLECTION
     ========================================================================== */
  function initButtonLightSweep() {
    if (typeof gsap === "undefined") return;

    const buttons = document.querySelectorAll(".btn-group .btn");

    buttons.forEach((btn) => {
      let sweep = btn.querySelector(".btn-light-sweep");
      if (!sweep) {
        sweep = document.createElement("span");
        sweep.className = "btn-light-sweep";
        btn.appendChild(sweep);
      }

      btn.addEventListener("mouseenter", () => {
        gsap.fromTo(
          sweep,
          { left: "-120%" },
          { left: "180%", duration: 0.65, ease: "power2.out" }
        );
      });
    });
  }

  /* ==========================================================================
     8. MOUSE PARALLAX ON HERO AREA
     ========================================================================== */
  function initMouseParallax() {
    if (typeof gsap === "undefined") return;

    const hero = document.querySelector(".video-demo");
    if (!hero) return;

    window.addEventListener("mousemove", (e) => {
      const normX = (e.clientX / window.innerWidth - 0.5) * 2;
      const normY = (e.clientY / window.innerHeight - 0.5) * 2;

      gsap.to(hero, {
        x: -normX * 8,
        y: -normY * 4,
        duration: 0.7,
        ease: "power1.out",
      });
    });
  }

  /* ==========================================================================
     9. CONTACT CARD SCROLLTRIGGER REVEAL & CURSOR SPOTLIGHT
     ========================================================================== */
  function initContactSection() {
    const contactCard = document.querySelector(".contact-section");
    if (!contactCard) return;

    // Spotlight cursor follow on Contact Card
    contactCard.addEventListener("mousemove", (e) => {
      const rect = contactCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      contactCard.style.setProperty("--spotlight-x", `${x}px`);
      contactCard.style.setProperty("--spotlight-y", `${y}px`);
    });

    // ScrollTrigger entrance
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined" && !prefersReducedMotion) {
      gsap.from(contactCard, {
        scrollTrigger: {
          trigger: contactCard,
          start: "top 88%",
        },
        opacity: 0,
        y: 80,
        scale: 0.95,
        filter: "blur(10px)",
        duration: 1.0,
        ease: "power3.out",
      });

      const contactItems = contactCard.querySelectorAll("p");
      if (contactItems.length) {
        gsap.from(contactItems, {
          scrollTrigger: {
            trigger: contactCard,
            start: "top 88%",
          },
          opacity: 0,
          y: 20,
          stagger: 0.12,
          duration: 0.75,
          delay: 0.25,
          ease: "power2.out",
        });
      }
    }
  }

  /* ==========================================================================
     10. CHATBOT HIGH-END ANIMATION & SPEECH BUBBLE
     ========================================================================== */
  function initChatbotPhysics() {
    const launcher = document.getElementById("chatbot-launcher");
    if (!launcher) return;

    // Mouse approach magnetic pull (max 5px)
    if (!isMobile && !prefersReducedMotion && typeof gsap !== "undefined") {
      const qBotX = gsap.quickTo(launcher, "x", { duration: 0.35, ease: "power2.out" });
      const qBotY = gsap.quickTo(launcher, "y", { duration: 0.35, ease: "power2.out" });

      window.addEventListener("mousemove", (e) => {
        const rect = launcher.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);

        if (dist < 100) {
          const pull = (1 - dist / 100) * 5;
          const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
          qBotX(Math.cos(angle) * pull);
          qBotY(Math.sin(angle) * pull);
        } else {
          qBotX(0);
          qBotY(0);
        }
      });

      // Hover scale and slight rotation
      launcher.addEventListener("mouseenter", () => {
        gsap.to(launcher, { scale: 1.1, rotation: 3, duration: 0.3, ease: "power2.out" });
      });

      launcher.addEventListener("mouseleave", () => {
        gsap.to(launcher, { scale: 1.0, rotation: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" });
      });

      // Click spring
      launcher.addEventListener("mousedown", () => {
        gsap.to(launcher, { scale: 0.9, duration: 0.1 });
      });
      launcher.addEventListener("mouseup", () => {
        gsap.to(launcher, { scale: 1.1, duration: 0.25, ease: "elastic.out(1, 0.4)" });
      });
    }

    // Speech bubble tooltip after 3.5 seconds
    setTimeout(() => {
      const speechBubble = document.getElementById("chatbot-speech-bubble");
      if (speechBubble) {
        speechBubble.classList.add("bubble-active");

        // Automatically fade out after 4.5 seconds
        setTimeout(() => {
          speechBubble.classList.remove("bubble-active");
        }, 4500);
      }
    }, 3500);
  }
})();
