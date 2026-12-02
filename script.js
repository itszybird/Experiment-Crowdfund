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

const clickerCounter = document.createElement("div");
clickerCounter.className = "secret-clicker-counter";
clickerCounter.setAttribute("role", "status");
clickerCounter.setAttribute("aria-live", "polite");
clickerCounter.hidden = true;

const clickerCount = document.createElement("span");
clickerCount.className = "secret-clicker-count";

const dismissClickerCounter = document.createElement("button");
dismissClickerCounter.type = "button";
dismissClickerCounter.className = "secret-clicker-dismiss";
dismissClickerCounter.setAttribute("aria-label", "Dismiss click counter");
dismissClickerCounter.textContent = "\u00d7";

clickerCounter.append(clickerCount, dismissClickerCounter);
document.body.append(clickerCounter);

const clickerRaisedDisplays = document.querySelectorAll("[data-clicker-raised]");
const clickerFundedDisplays = document.querySelectorAll("[data-clicker-funded]");
const clickerMeters = document.querySelectorAll("[data-clicker-meter]");
const clickerGoalAmount = Number(
  document.querySelector("[data-clicker-goal]").textContent.replace(/[^\d.]/g, "")
);
let clickerRaisedAmount = Number(
  clickerRaisedDisplays[0].textContent.replace(/[^\d.]/g, "")
);

const updateClickerFunding = () => {
  const fundedPercent = Math.min(100, (clickerRaisedAmount / clickerGoalAmount) * 100);
  const formattedPercent = `${Number(fundedPercent.toFixed(2))}%`;
  const formattedAmount = `$${clickerRaisedAmount.toLocaleString("en-US")}`;

  clickerRaisedDisplays.forEach((display) => {
    display.textContent = formattedAmount;
  });
  clickerFundedDisplays.forEach((display) => {
    display.textContent = formattedPercent;
  });
  clickerMeters.forEach((meter) => {
    meter.style.width = `${fundedPercent}%`;
  });
};

const playDonationConfetti = (button) => {
  if (prefersReducedMotion) return;

  const colors = ["#31b8a4", "#ffd166", "#ef476f", "#5b8def", "#f7f7f7"];
  const bounds = button.getBoundingClientRect();
  const originX = bounds.left + bounds.width / 2;
  const originY = bounds.top + bounds.height / 2;

  for (let index = 0; index < 28; index += 1) {
    const piece = document.createElement("span");
    const duration = 800 + Math.random() * 500;
    piece.className = "donation-confetti-piece";
    piece.style.left = `${originX}px`;
    piece.style.top = `${originY}px`;
    piece.style.setProperty("--confetti-color", colors[index % colors.length]);
    piece.style.setProperty("--confetti-size", `${4 + Math.random() * 5}px`);
    piece.style.setProperty("--confetti-x", `${Math.round((Math.random() - 0.5) * 300)}px`);
    piece.style.setProperty("--confetti-y", `${Math.round(-120 + Math.random() * 300)}px`);
    piece.style.setProperty("--confetti-rotation", `${Math.round(Math.random() * 720 - 360)}deg`);
    piece.style.setProperty("--confetti-duration", `${duration}ms`);
    document.body.append(piece);
    window.setTimeout(() => piece.remove(), duration + 40);
  }
};

const showDollarPop = (button) => {
  const bounds = button.getBoundingClientRect();
  const dollarPop = document.createElement("span");
  dollarPop.className = "clicker-dollar-pop";
  dollarPop.setAttribute("aria-hidden", "true");
  dollarPop.textContent = "+$1";
  dollarPop.style.left = `${bounds.left + bounds.width / 2}px`;
  dollarPop.style.top = `${bounds.top + 8}px`;
  document.body.append(dollarPop);
  window.setTimeout(() => dollarPop.remove(), 900);
};

let fundButtonClickCount = 0;
dismissClickerCounter.addEventListener("click", () => {
  clickerCounter.hidden = true;
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const fundButton = event.target.closest("#pledge-creator .js-fund-button");
  if (!fundButton) return;

  event.preventDefault();
  event.stopImmediatePropagation();
  fundButtonClickCount += 1;
  clickerRaisedAmount += 1;
  updateClickerFunding();
  showDollarPop(fundButton);

  if (fundButtonClickCount === 1) {
    fundButton.textContent = "Thank you for donating";
    fundButton.setAttribute("aria-live", "polite");
    playDonationConfetti(fundButton);
  }

  if (fundButtonClickCount >= 10) {
    clickerCount.textContent = `${fundButtonClickCount} clicks`;
    clickerCounter.hidden = false;
    clickerCounter.classList.remove("is-counting");
    void clickerCounter.offsetWidth;
    clickerCounter.classList.add("is-counting");
  }
}, true);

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
