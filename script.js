/* ==========================================================================
   TECHFEST IIT BOMBAY — CONCEPT SITE SCRIPT
   Sections: Loader / Smooth Scroll / Cursor / Nav / Reveals / Counters /
             Tilt / Magnetic / Three.js (bg, hero core, experience core) / Form
   ========================================================================== */

(function () {
  "use strict";

  document.body.classList.add("loaded");

  gsap.registerPlugin(ScrollTrigger);

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ *
   * LOADER
   * ------------------------------------------------------------------ */
  const loader = document.getElementById("loader");
  const loaderPercent = document.getElementById("loaderPercent");
  let loadProgress = { val: 0 };

  function finishLoader() {
    gsap.to(loader, {
      opacity: 0,
      duration: 0.7,
      ease: "power2.inOut",
      onComplete: () => {
        loader.style.display = "none";
        document.body.classList.add("loaded");
        playHeroIntro();
      }
    });
  }

  gsap.to(loadProgress, {
    val: 100,
    duration: 1.8,
    ease: "power1.inOut",
    onUpdate: () => { loaderPercent.textContent = Math.round(loadProgress.val); },
    onComplete: finishLoader
  });

  /* ------------------------------------------------------------------ *
   * LENIS SMOOTH SCROLL + GSAP SYNC
   * ------------------------------------------------------------------ */
  let lenis;
  if (!prefersReducedMotion && window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Anchor links respect Lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -20 });
      else target.scrollIntoView({ behavior: "smooth" });
      document.getElementById("mobileMenu").classList.remove("open");
      document.getElementById("hamburger").classList.remove("active");
    });
  });

  /* ------------------------------------------------------------------ *
   * CUSTOM CURSOR
   * ------------------------------------------------------------------ */
  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");

  if (cursorDot && cursorRing && window.matchMedia("(pointer: fine)").matches) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      gsap.to(cursorDot, { x: mx, y: my, duration: 0.05, overwrite: true });
    });

    gsap.ticker.add(() => {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      gsap.set(cursorRing, { x: rx, y: ry });
    });

    document.querySelectorAll("a, button, [data-magnetic], [data-tilt], input, select, textarea").forEach((el) => {
      el.addEventListener("mouseenter", () => cursorRing.classList.add("hover"));
      el.addEventListener("mouseleave", () => cursorRing.classList.remove("hover"));
    });
  }

  /* ------------------------------------------------------------------ *
   * MAGNETIC BUTTONS
   * ------------------------------------------------------------------ */
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const relX = e.clientX - r.left - r.width / 2;
      const relY = e.clientY - r.top - r.height / 2;
      gsap.to(el, { x: relX * 0.35, y: relY * 0.5, duration: 0.4, ease: "power2.out" });
    });
    el.addEventListener("mouseleave", () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
    });
  });

  /* ------------------------------------------------------------------ *
   * NAVBAR STATE + MOBILE MENU
   * ------------------------------------------------------------------ */
  const navbar = document.getElementById("navbar");
  ScrollTrigger.create({
    start: 40,
    onUpdate: (self) => navbar.classList.toggle("scrolled", self.scroll() > 40)
  });

  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    mobileMenu.classList.toggle("open");
  });
  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    hamburger.classList.remove("active");
    mobileMenu.classList.remove("open");
  }));

  /* ------------------------------------------------------------------ *
   * SCROLL REVEALS
   * ------------------------------------------------------------------ */
  function initReveals() {
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none reverse"
        }
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * HERO INTRO TIMELINE (plays once loader finishes)
   * ------------------------------------------------------------------ */
  function playHeroIntro() {
    initReveals();
    initCounters();
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.to(".hero .eyebrow", { opacity: 1, y: 0, duration: 0.7 })
      .to(".hero .title-line", { opacity: 1, y: 0, duration: 1, stagger: 0.12 }, "-=0.4")
      .to(".hero-subtitle", { opacity: 1, y: 0, duration: 0.8 }, "-=0.6")
      .to(".hero-actions", { opacity: 1, y: 0, duration: 0.8 }, "-=0.5")
      .to(".hero-stats", { opacity: 1, y: 0, duration: 0.8 }, "-=0.5");
  }

  /* ------------------------------------------------------------------ *
   * ANIMATED COUNTERS
   * ------------------------------------------------------------------ */
  function initCounters() {
    document.querySelectorAll(".stat-num").forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      const counter = { val: 0 };
      gsap.to(counter, {
        val: target,
        duration: 2.2,
        delay: 0.6,
        ease: "power2.out",
        onUpdate: () => { el.textContent = Math.round(counter.val).toLocaleString("en-IN"); }
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 3D TILT CARDS
   * ------------------------------------------------------------------ */
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, {
        rotateY: px * 14,
        rotateX: -py * 14,
        duration: 0.4,
        ease: "power2.out",
        transformPerspective: 700
      });
    });
    card.addEventListener("mouseleave", () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
    });
  });

  /* ------------------------------------------------------------------ *
   * TIMELINE PROGRESS FILL
   * ------------------------------------------------------------------ */
  const timelineTrack = document.querySelector(".timeline-track");
  const timelineFill = document.getElementById("timelineFill");
  if (timelineTrack && timelineFill) {
    gsap.to(timelineFill, {
      height: "100%",
      ease: "none",
      scrollTrigger: {
        trigger: timelineTrack,
        start: "top 70%",
        end: "bottom 60%",
        scrub: 0.6
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * REGISTRATION FORM
   * ------------------------------------------------------------------ */
  const regForm = document.getElementById("regForm");
  const regSuccess = document.getElementById("regSuccess");
  if (regForm) {
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      gsap.to(regForm, {
        opacity: 0, y: -16, duration: 0.4, ease: "power2.in",
        onComplete: () => {
          regForm.style.display = "none";
          regSuccess.classList.add("show");
        }
      });
    });
  }

  /* ======================================================================
     THREE.JS — SCENE 1: PERSISTENT BACKGROUND PARTICLE UNIVERSE
     ====================================================================== */
  function initBackgroundScene() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || !window.THREE) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 12;

    // Particle field
    const count = window.innerWidth < 760 ? 700 : 1800;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30 - 5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const colorA = new THREE.Color(0x00e5ff);
    const colorB = new THREE.Color(0x8b5cf6);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const c = colorA.clone().lerp(colorB, Math.random());
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let mouseX = 0, mouseY = 0;
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5);
      mouseY = (e.clientY / window.innerHeight - 0.5);
    });

    function resize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener("resize", resize);

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      points.rotation.y = t * 0.015;
      points.rotation.x = t * 0.008;
      camera.position.x += (mouseX * 2 - camera.position.x) * 0.02;
      camera.position.y += (-mouseY * 2 - camera.position.y) * 0.02;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    }
    animate();
  }

  /* ======================================================================
     THREE.JS — SCENE 2: HERO ROTATING FUTURISTIC OBJECT
     ====================================================================== */
  function initHeroScene() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas || !window.THREE) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const heroEl = document.getElementById("hero");
    renderer.setSize(heroEl.clientWidth, heroEl.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, heroEl.clientWidth / heroEl.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 7);

    const group = new THREE.Group();
    scene.add(group);

    // Core icosahedron wireframe
    const coreGeo = new THREE.IcosahedronGeometry(1.7, 1);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.85 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    const innerGeo = new THREE.IcosahedronGeometry(1.15, 0);
    const innerMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.5 });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    group.add(inner);

    // Orbit rings
    const ringColors = [0x00e5ff, 0x3b6bff, 0x8b5cf6];
    const rings = [];
    ringColors.forEach((color, i) => {
      const ringGeo = new THREE.TorusGeometry(2.4 + i * 0.42, 0.006, 8, 120);
      const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 - i * 0.08 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.4 + i * 0.5;
      ring.rotation.y = i * 0.7;
      group.add(ring);
      rings.push(ring);
    });

    let mouseX = 0, mouseY = 0;
    heroEl.addEventListener("mousemove", (e) => {
      const r = heroEl.getBoundingClientRect();
      mouseX = (e.clientX - r.left) / r.width - 0.5;
      mouseY = (e.clientY - r.top) / r.height - 0.5;
    });

    function resize() {
      camera.aspect = heroEl.clientWidth / heroEl.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(heroEl.clientWidth, heroEl.clientHeight);
    }
    window.addEventListener("resize", resize);

    // Scroll-based scale/rotation
    gsap.to(group.scale, {
      x: 0.4, y: 0.4, z: 0.4,
      scrollTrigger: { trigger: heroEl, start: "top top", end: "bottom top", scrub: 0.6 }
    });
    gsap.to(group.rotation, {
      y: Math.PI * 0.6,
      scrollTrigger: { trigger: heroEl, start: "top top", end: "bottom top", scrub: 0.6 }
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      core.rotation.y = t * 0.25;
      core.rotation.x = t * 0.12;
      inner.rotation.y = -t * 0.35;
      inner.rotation.x = t * 0.2;
      rings.forEach((ring, i) => { ring.rotation.z = t * (0.08 + i * 0.03); });

      group.rotation.y += (mouseX * 0.6 - group.rotation.y) * 0.015;
      group.rotation.x += (-mouseY * 0.4 - group.rotation.x) * 0.015;

      renderer.render(scene, camera);
    }
    animate();
  }

  /* ======================================================================
     THREE.JS — SCENE 3: EXPERIENCE ZONE "NEURAL CORE"
     Rotating holographic core + orbit rings + floating connected nodes
     ====================================================================== */
  function initExperienceScene() {
    const canvas = document.getElementById("core-canvas");
    const section = document.getElementById("experience");
    if (!canvas || !section || !window.THREE) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(section.clientWidth, section.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, section.clientWidth / section.clientHeight, 0.1, 100);
    camera.position.set(1.2, 0.3, 8);

    const group = new THREE.Group();
    group.position.x = 1.6;
    scene.add(group);

    // Central core
    const coreGeo = new THREE.IcosahedronGeometry(1.5, 2);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.7 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    const coreGlowGeo = new THREE.IcosahedronGeometry(0.9, 1);
    const coreGlowMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.55 });
    const coreGlow = new THREE.Mesh(coreGlowGeo, coreGlowMat);
    group.add(coreGlow);

    // Orbit rings
    const rings = [];
    [2.2, 2.7, 3.2].forEach((radius, i) => {
      const ringGeo = new THREE.TorusGeometry(radius, 0.005, 8, 128);
      const ringMat = new THREE.MeshBasicMaterial({
        color: i === 1 ? 0x3b6bff : 0x00e5ff, transparent: true, opacity: 0.35
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.random() * Math.PI;
      ring.rotation.y = Math.random() * Math.PI;
      group.add(ring);
      rings.push(ring);
    });

    // Floating nodes connected with lines
    const nodeCount = 14;
    const nodes = [];
    const nodeGeo = new THREE.SphereGeometry(0.045, 8, 8);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / nodeCount);
      const theta = Math.sqrt(nodeCount * Math.PI) * phi;
      const radius = 3.7;
      const node = new THREE.Mesh(nodeGeo, nodeMat.clone());
      node.position.setFromSphericalCoords(radius, phi, theta);
      node.userData.basePos = node.position.clone();
      node.userData.offset = Math.random() * Math.PI * 2;
      group.add(node);
      nodes.push(node);
    }

    // Connecting lines (each node to core + a couple neighbors)
    const lineMat = new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.18 });
    nodes.forEach((node, i) => {
      const linePts = [node.position.clone(), new THREE.Vector3(0, 0, 0)];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
      const line = new THREE.Line(lineGeo, lineMat);
      group.add(line);
      node.userData.line = line;

      const next = nodes[(i + 3) % nodes.length];
      if (next) {
        const l2geo = new THREE.BufferGeometry().setFromPoints([node.position.clone(), next.position ? next.position.clone() : node.position.clone()]);
        const l2 = new THREE.Line(l2geo, lineMat);
        group.add(l2);
        node.userData.crossLine = l2;
        node.userData.crossTarget = next;
      }
    });

    // Mouse control (drag to rotate)
    let isDragging = false;
    let prevX = 0, prevY = 0;
    let targetRotY = 0, targetRotX = 0;
    let autoRotate = true;

    canvas.addEventListener("pointerdown", (e) => {
      isDragging = true; autoRotate = false;
      prevX = e.clientX; prevY = e.clientY;
    });
    window.addEventListener("pointerup", () => { isDragging = false; });
    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.005;
      targetRotX += dy * 0.005;
      prevX = e.clientX; prevY = e.clientY;
    });

    // Gentle parallax when not dragging
    let hoverX = 0, hoverY = 0;
    section.addEventListener("mousemove", (e) => {
      const r = section.getBoundingClientRect();
      hoverX = (e.clientX - r.left) / r.width - 0.5;
      hoverY = (e.clientY - r.top) / r.height - 0.5;
    });

    function resize() {
      camera.aspect = section.clientWidth / section.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(section.clientWidth, section.clientHeight);
    }
    window.addEventListener("resize", resize);

    // Scroll-based scale into focus
    gsap.fromTo(group.scale,
      { x: 0.6, y: 0.6, z: 0.6 },
      {
        x: 1, y: 1, z: 1,
        scrollTrigger: { trigger: section, start: "top bottom", end: "top center", scrub: 0.6 }
      }
    );

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      core.rotation.y = t * 0.2;
      core.rotation.x = t * 0.1;
      coreGlow.rotation.y = -t * 0.3;
      rings.forEach((ring, i) => { ring.rotation.z = t * (0.05 + i * 0.025); });

      nodes.forEach((node) => {
        const base = node.userData.basePos;
        const off = node.userData.offset;
        node.position.copy(base).multiplyScalar(1 + Math.sin(t * 0.6 + off) * 0.03);
        if (node.userData.line) {
          const pos = node.userData.line.geometry.attributes.position;
          pos.setXYZ(0, node.position.x, node.position.y, node.position.z);
          pos.needsUpdate = true;
        }
        if (node.userData.crossLine && node.userData.crossTarget) {
          const pos = node.userData.crossLine.geometry.attributes.position;
          pos.setXYZ(0, node.position.x, node.position.y, node.position.z);
          pos.setXYZ(1, node.userData.crossTarget.position.x, node.userData.crossTarget.position.y, node.userData.crossTarget.position.z);
          pos.needsUpdate = true;
        }
      });

      if (autoRotate && !isDragging) targetRotY += 0.0025;
      group.rotation.y += (targetRotY + hoverX * 0.4 - group.rotation.y) * 0.06;
      group.rotation.x += (targetRotX - hoverY * 0.25 - group.rotation.x) * 0.06;

      renderer.render(scene, camera);
    }
    animate();
  }

  /* ------------------------------------------------------------------ *
   * INIT
   * ------------------------------------------------------------------ */
  window.addEventListener("DOMContentLoaded", () => {
    initBackgroundScene();
    initHeroScene();
    initExperienceScene();
  });

  window.addEventListener("load", () => {
    ScrollTrigger.refresh();
  });



  const eventTabs = document.querySelectorAll(".event-tab");
const eventCards = document.querySelectorAll(".event-card");

eventTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const filter = tab.dataset.filter;

    eventTabs.forEach((btn) => btn.classList.remove("active"));
    tab.classList.add("active");

    eventCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hide", !match);
    });

    ScrollTrigger.refresh();
  });
});


// Countdown Timer
const targetDate = new Date("2026-12-16T09:00:00").getTime();

function updateCountdown() {
  const now = new Date().getTime();
  const diff = targetDate - now;

  if (diff <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

setInterval(updateCountdown, 1000);
updateCountdown();

// AI Event Guide
function suggestEvent(type) {
  const reply = document.getElementById("aiReply");

  const suggestions = {
    coding: "Recommended path: Hackathon, Coding Arena, and Cybersecurity CTF. Best for problem solvers and fast builders.",
    robotics: "Recommended path: Robotics Championship, Drone Racing, and Future Mobility Showcase. Best for hardware and automation lovers.",
    ai: "Recommended path: AI / ML Challenge, AI Lab, and Future Computing Lecture. Best for machine learning and research-minded students.",
    startup: "Recommended path: Startup Pitch Battle, Innovation Dome, and Industry Networking. Best for founders and product thinkers."
  };

  reply.textContent = suggestions[type] || "Explore all arenas and build your own path.";
}


})();