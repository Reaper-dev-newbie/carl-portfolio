/* =========================================================
   Carl Patrick C. Lorono — Portfolio 2026
   Progressive enhancement, no dependencies.
   ========================================================= */

(() => {
  "use strict";

  const doc = document;
  const root = doc.documentElement;
  const body = doc.body;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile navigation ---------- */

  const header = doc.querySelector(".site-header");
  const menuToggle = doc.querySelector(".menu-toggle");
  const nav = doc.querySelector(".primary-nav");
  const navLinks = [...doc.querySelectorAll(".primary-nav a")];

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!menuToggle || !nav) return;
    body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    const label = menuToggle.querySelector(".menu-label");
    if (label) label.textContent = "Menu";
    if (returnFocus) menuToggle.focus();
  };

  const openMenu = () => {
    if (!menuToggle || !nav) return;
    body.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
    const label = menuToggle.querySelector(".menu-label");
    if (label) label.textContent = "Close";
    const firstLink = nav.querySelector("a");
    if (firstLink) window.setTimeout(() => firstLink.focus(), 120);
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      isOpen ? closeMenu() : openMenu();
    });

    navLinks.forEach((link) => link.addEventListener("click", () => closeMenu()));

    doc.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && body.classList.contains("menu-open")) {
        closeMenu({ returnFocus: true });
      }
    });

    doc.addEventListener("click", (event) => {
      if (!body.classList.contains("menu-open")) return;
      if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---------- Header + scroll progress ---------- */

  const progressBar = doc.querySelector(".page-progress span");

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);

    if (progressBar) {
      const scrollable = doc.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(y / scrollable, 1) : 0;
      progressBar.style.width = `${progress * 100}%`;
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active section ---------- */

  const sections = [...doc.querySelectorAll("main section[id]")];
  const navBySection = new Map(
    navLinks.map((link) => [link.getAttribute("href")?.replace("#", ""), link])
  );

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;
        navLinks.forEach((link) => link.classList.remove("active"));
        const activeLink = navBySection.get(visible.target.id);
        if (activeLink) activeLink.classList.add("active");
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.01, 0.15, 0.3] }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------- Reveal on scroll ---------- */

  const revealItems = [...doc.querySelectorAll(".reveal")];

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- Animated counters ---------- */

  const counters = [...doc.querySelectorAll("[data-count]")];

  const formatCount = (value, el) => {
    const decimals = Number(el.dataset.decimals || 0);
    const pad = Number(el.dataset.pad || 0);
    const suffix = el.dataset.suffix || "";
    let text;

    if (decimals > 0) {
      text = value.toFixed(decimals);
    } else if (pad > 0) {
      text = String(Math.round(value)).padStart(pad, "0");
    } else {
      text = Math.round(value).toLocaleString("en-US");
    }

    return `${text}${suffix}`;
  };

  const animateCounter = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion) {
      el.textContent = formatCount(target, el);
      return;
    }

    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatCount(target * eased, el);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = formatCount(target, el);
      }
    };

    requestAnimationFrame(tick);
  };

  if (counters.length) {
    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );

      counters.forEach((counter) => counterObserver.observe(counter));
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------- Pointer glow ---------- */

  const glow = doc.querySelector(".cursor-glow");

  if (glow && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let currentX = pointerX;
    let currentY = pointerY;
    let rafId = null;

    const renderGlow = () => {
      currentX += (pointerX - currentX) * 0.1;
      currentY += (pointerY - currentY) * 0.1;
      glow.style.transform = `translate3d(${currentX - 340}px, ${currentY - 340}px, 0)`;

      if (Math.abs(pointerX - currentX) > 0.5 || Math.abs(pointerY - currentY) > 0.5) {
        rafId = requestAnimationFrame(renderGlow);
      } else {
        rafId = null;
      }
    };

    window.addEventListener(
      "pointermove",
      (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        body.classList.add("pointer-active");
        if (rafId === null) rafId = requestAnimationFrame(renderGlow);
      },
      { passive: true }
    );

    doc.addEventListener("mouseleave", () => body.classList.remove("pointer-active"));
  }

  /* ---------- Copy email ---------- */

  const copyButton = doc.querySelector(".copy-button");

  if (copyButton) {
    const copyText = copyButton.dataset.copy || "";
    const copyLabel = copyButton.querySelector("span");

    const showCopied = () => {
      copyButton.classList.add("copied");
      if (copyLabel) copyLabel.textContent = "Copied!";
      window.setTimeout(() => {
        copyButton.classList.remove("copied");
        if (copyLabel) copyLabel.textContent = "Copy email";
      }, 2200);
    };

    const fallbackCopy = () => {
      const textarea = doc.createElement("textarea");
      textarea.value = copyText;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      body.appendChild(textarea);
      textarea.select();
      try {
        doc.execCommand("copy");
        showCopied();
      } catch {
        if (copyLabel) copyLabel.textContent = "Copy failed";
      }
      textarea.remove();
    };

    copyButton.addEventListener("click", async () => {
      if (!copyText) return;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(copyText);
          showCopied();
        } catch {
          fallbackCopy();
        }
      } else {
        fallbackCopy();
      }
    });
  }

  /* ---------- Footer year ---------- */

  const year = doc.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
