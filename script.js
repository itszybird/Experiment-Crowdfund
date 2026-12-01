document.querySelectorAll('[data-bs-toggle="collapse"][data-bs-target]').forEach((toggle) => {
  const selector = toggle.getAttribute("data-bs-target");
  const panel = selector ? document.querySelector(selector) : null;

  if (!panel) return;

  const closePanel = () => {
    toggle.classList.add("collapsed");
    toggle.setAttribute("aria-expanded", "false");
    panel.classList.remove("in", "show");
  };

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.classList.toggle("collapsed", expanded);
    toggle.setAttribute("aria-expanded", String(!expanded));
    panel.classList.toggle("in", !expanded);
    panel.classList.toggle("show", !expanded);
  });

  panel.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closePanel();
    }
  });
});

const interactiveSelector = [
  ".hero-image",
  ".funding-box",
  ".budget-row",
  ".local-media-placeholder",
  ".tag",
  ".fund-btn",
  ".drilldown-link",
  ".how-it-works-link",
  ".project-nav .social-btn a",
].join(", ");

document.querySelectorAll(interactiveSelector).forEach((element) => {
  element.classList.add("pointer-reactive");
});

const backToTop = document.querySelector(".back-to-top");
if (backToTop) {
  const updateBackToTopVisibility = () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 160);
  };

  updateBackToTopVisibility();
  window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.08,
    rootMargin: "0px 0px -36px 0px",
  });

  document
    .querySelectorAll(".project-page-content > section, .meet-team, .milestones-timeline .event")
    .forEach((element) => {
      element.classList.add("scroll-reveal");
      revealObserver.observe(element);
    });
}

document.addEventListener("click", (event) => {
  if (
    prefersReducedMotion ||
    event.detail === 0 ||
    typeof navigator.vibrate !== "function" ||
    !(event.target instanceof Element)
  ) {
    return;
  }

  const interactiveElement = event.target.closest("a[href], button, [role='button']");
  if (!interactiveElement || interactiveElement.matches(":disabled, [aria-disabled='true']")) return;

  navigator.vibrate(10);
});

if (!prefersReducedMotion) {
  const pointerLight = document.createElement("span");
  pointerLight.className = "pointer-light";
  pointerLight.setAttribute("aria-hidden", "true");
  document.body.append(pointerLight);

  let pressedElement = null;
  let hoveredElement = null;
  let releaseTimer = 0;

  const getInteractiveElement = (target) =>
    target instanceof Element ? target.closest(interactiveSelector) : null;

  const moveLight = (event) => {
    pointerLight.style.left = `${event.clientX}px`;
    pointerLight.style.top = `${event.clientY}px`;
    pointerLight.classList.add("is-visible");
  };

  const hideLight = () => {
    pointerLight.classList.remove("is-visible");
  };

  const setHoveredElement = (element) => {
    if (hoveredElement === element) return;

    if (hoveredElement) hoveredElement.classList.remove("is-pointer-hovered");
    hoveredElement = element;
    if (hoveredElement) hoveredElement.classList.add("is-pointer-hovered");
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;

    const element = getInteractiveElement(event.target);
    setHoveredElement(element);

    if (element) {
      moveLight(event);
    } else {
      hideLight();
    }
  });

  document.addEventListener("pointerdown", (event) => {
    pressedElement = getInteractiveElement(event.target);
    if (!pressedElement) return;

    pressedElement.classList.add("is-pointer-pressed");
    moveLight(event);
  });

  document.addEventListener("pointerup", (event) => {
    if (!pressedElement) return;

    const element = pressedElement;
    pressedElement = null;
    window.clearTimeout(releaseTimer);
    releaseTimer = window.setTimeout(() => {
      element.classList.remove("is-pointer-pressed");
    }, event.pointerType === "touch" ? 260 : 80);

    if (event.pointerType === "touch") {
      window.setTimeout(hideLight, 320);
    }
  });

  document.addEventListener("pointercancel", () => {
    if (pressedElement) {
      pressedElement.classList.remove("is-pointer-pressed");
      pressedElement = null;
    }
    setHoveredElement(null);
    hideLight();
  });

  document.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) {
      setHoveredElement(null);
      hideLight();
    }
  });

  window.addEventListener("blur", () => {
    setHoveredElement(null);
    hideLight();
  });
}
