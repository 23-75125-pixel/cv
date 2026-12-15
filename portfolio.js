const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

function setupNav() {
  const nav = $("#nav"), burger = $("#burger");
  const close = () => { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); burger.textContent = "Menu"; };
  burger.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); burger.textContent = open ? "Close" : "Menu";
  });
  $$("#menu a").forEach(link => link.addEventListener("click", close));
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    $$("#menu a").forEach(link => link.classList.toggle("on", link.hash === `#${entry.target.id}`));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(section => observer.observe(section));
}

function setupReveal() {
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("motion-ready");
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
  }), { threshold: .12 });
  $$(".reveal").forEach(el => io.observe(el));
}

function setupPortal() {
  const track = $("#portalTrack"), stage = $("#portalStage"), title = $("#portalTitle");
  const left = $(".panel-left"), right = $(".panel-right"), image = $(".portal-image");
  const wash = $(".duotone"), dots = $$(".portal-dot"), halves = $$(':scope > span', title);
  let ticking = false;
  const render = () => {
    const rect = track.getBoundingClientRect(), distance = Math.max(1, track.offsetHeight - stage.offsetHeight);
    const progress = Math.max(0, Math.min(1, -rect.top / distance));
    const opening = Math.max(0, Math.min(1, progress / .48));
    const openSmooth = opening * opening * (3 - 2 * opening);
    const faceProgress = Math.max(0, Math.min(1, (progress - .42) / .58));
    const faceSmooth = faceProgress * faceProgress * (3 - 2 * faceProgress);
    stage.classList.toggle("is-scrolled", progress > .42);
    const width = stage.clientWidth;
    left.style.transform = `translateX(${-openSmooth * (width * .56 + left.offsetWidth)}px)`;
    right.style.transform = `translateX(${openSmooth * (width * .56 + right.offsetWidth)}px)`;
    image.style.transform = `translateY(${-faceSmooth * 110}px) scale(${1.12 - openSmooth * .12})`;
    wash.style.opacity = String(openSmooth * .18);
    title.style.transform = `translate(-50%,-50%) scale(${1 + openSmooth * .18})`;
    title.style.letterSpacing = `${-.03 - openSmooth * .035}em`;
    halves[0].style.transform = `translateX(${-openSmooth * width * .22}px)`;
    halves[1].style.transform = `translateX(${openSmooth * width * .22}px)`;
    dots[0].style.transform = `translate(calc(-50% - ${openSmooth * width * .34}px),calc(-50% - ${openSmooth * stage.clientHeight * .28}px))`;
    dots[1].style.transform = `translate(calc(-50% + ${openSmooth * width * .34}px),calc(-50% + ${openSmooth * stage.clientHeight * .28}px))`;
    ticking = false;
  };
  const requestRender = () => { if (!ticking) { requestAnimationFrame(render); ticking = true; } };
  addEventListener("scroll", requestRender, { passive: true }); addEventListener("resize", requestRender); render();
  requestAnimationFrame(() => stage.classList.add("is-entered"));
}

function setupDeck() {
  const deck = $("#deck"), cards = $$(".sleeve", deck), dots = $("#deckDots"), hint = $("#deckHint");
  let order = cards, drag = null, animating = false;
  const dotButtons = cards.map((card, i) => {
    const button = document.createElement("button"); button.type = "button"; button.setAttribute("aria-label", `Show ${card.dataset.title}`);
    button.addEventListener("click", () => { const index = order.indexOf(card); if (index > 0) { order = [...order.slice(index), ...order.slice(0, index)]; paint(); } });
    dots.append(button); return button;
  });
  const paint = () => {
    order.forEach((card, index) => {
      card.classList.remove("is-top"); card.style.zIndex = String(order.length - index);
      card.style.transform = `translate(${index * 3.2}%,${index * 2}%) rotate(${index === 0 ? 1 : index === 1 ? -4 : 7}deg) scale(${1 - index * .04})`;
      if (index === 0) card.classList.add("is-top");
    });
    const current = cards.indexOf(order[0]);
    dotButtons.forEach((dot, i) => dot.setAttribute("aria-current", String(i === current)));
    hint.textContent = `${order[0].dataset.title}  /  ${order[0].dataset.label}`;
  };
  const advance = direction => {
    if (animating) return; animating = true;
    const top = order[0]; top.classList.add(direction < 0 ? "throw-left" : "throw-right");
    setTimeout(() => { top.classList.remove("throw-left", "throw-right"); order = [...order.slice(1), top]; paint(); animating = false; }, 480);
  };
  deck.addEventListener("pointerdown", event => {
    if (event.target.closest("button") || animating) return;
    const card = order[0]; drag = { id: event.pointerId, x: event.clientX, y: event.clientY, card, moved: false };
    card.setPointerCapture(event.pointerId); card.style.transition = "none";
  });
  deck.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (Math.abs(dx) > 4) drag.moved = true;
    drag.card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx * .045}deg) scale(1.025)`;
  });
  const release = event => {
    if (!drag || drag.id !== event.pointerId) return;
    const { card, x } = drag, dx = event.clientX - x; drag = null; card.style.transition = "";
    if (Math.abs(dx) > deck.clientWidth * .1) advance(dx < 0 ? -1 : 1); else paint();
  };
  deck.addEventListener("pointerup", release); deck.addEventListener("pointercancel", release);
  deck.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); advance(event.key === "ArrowLeft" ? -1 : 1); }
  });
  $("#prevRelease").addEventListener("click", () => advance(-1)); $("#nextRelease").addEventListener("click", () => advance(1));
  paint();
}

function setupOrbit() {
  if (reduceMotion) return;
  const section = $(".statement"), photo = $(".orbit-photo"); let busy = false;
  const update = () => {
    if (busy) return; busy = true;
    requestAnimationFrame(() => {
      const r = section.getBoundingClientRect(), progress = (innerHeight - r.top) / (innerHeight + r.height);
      photo.style.transform = `translateY(${(progress - .5) * 100}px) rotate(${(progress - .5) * 18}deg)`; busy = false;
    });
  };
  addEventListener("scroll", update, { passive: true }); update();
}

$("#year").textContent = new Date().getFullYear();
setupNav(); setupReveal(); setupPortal(); setupDeck(); setupOrbit();
