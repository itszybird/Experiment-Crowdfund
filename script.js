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

const timelineSection = document.querySelector(".js-timeline");
if (timelineSection) {
  const timelineDetailPanel = timelineSection.querySelector(".timeline-detail-panel");
  const timelinePrompt = timelineSection.querySelector(".timeline-prompt");
  const timelineDetailDate = timelineSection.querySelector(".timeline-detail-date");
  const timelineDetailTitle = timelineSection.querySelector(".timeline-detail-title");
  const timelineDetailCopy = timelineSection.querySelector(".timeline-detail-copy");
  const timelineTriggers = Array.from(timelineSection.querySelectorAll(".timeline-trigger"));

  if (
    timelineDetailPanel &&
    timelinePrompt &&
    timelineDetailDate &&
    timelineDetailTitle &&
    timelineDetailCopy
  ) {
    const timelineBreakpoint = window.matchMedia("(max-width: 991px)");
    const timelinePanelHome = timelineDetailPanel.parentElement;
    const timelinePanelHomeNextSibling = timelineDetailPanel.nextSibling;
    let activeTimelineTrigger = null;

    const positionTimelinePanel = (trigger) => {
      if (timelineBreakpoint.matches && trigger) {
        const event = trigger.closest(".event");
        if (event) event.appendChild(timelineDetailPanel);
      } else if (timelinePanelHome && timelineDetailPanel.parentElement !== timelinePanelHome) {
        timelinePanelHome.insertBefore(timelineDetailPanel, timelinePanelHomeNextSibling);
      }
    };

    const showTimelineDetails = (trigger) => {
      const description = trigger.closest(".description");
      const title = description ? description.querySelector("h2") : null;
      const event = trigger.closest(".event");
      const detailTemplate = event ? event.querySelector(".timeline-detail-template") : null;
      if (!title || !detailTemplate || !detailTemplate.content.childElementCount) {
        console.error("A timeline milestone is missing its title or detail markup.");
        return;
      }

      activeTimelineTrigger = trigger;
      positionTimelinePanel(trigger);
      timelinePrompt.hidden = true;
      timelineDetailDate.textContent = trigger.textContent.trim();
      timelineDetailTitle.textContent = title.textContent.trim();
      timelineDetailCopy.replaceChildren(detailTemplate.content.cloneNode(true));
      timelineDetailDate.hidden = false;
      timelineDetailTitle.hidden = false;
      timelineDetailCopy.hidden = false;
      timelineTriggers.forEach((item) => {
        item.setAttribute("aria-expanded", String(item === trigger));
      });
      timelineDetailPanel.hidden = false;
      timelineDetailPanel.classList.add("is-open");
    };

    timelineBreakpoint.addEventListener("change", () => {
      if (activeTimelineTrigger) positionTimelinePanel(activeTimelineTrigger);
    });

    timelineTriggers.forEach((trigger) => {
      const eventArea = trigger.closest(".event-description");
      if (eventArea) {
        eventArea.addEventListener("pointerenter", (event) => {
          if (event.pointerType !== "touch") showTimelineDetails(trigger);
        });
      }
      trigger.addEventListener("focus", () => showTimelineDetails(trigger));
      trigger.addEventListener("click", () => showTimelineDetails(trigger));
    });
  }
}

const budgetChart = document.querySelector(".project-budget .budget-chart");
if (budgetChart) {
  const budgetRows = Array.from(document.querySelectorAll(".project-budget .budget-row"));
  const budgetSegments = budgetRows.map((row) => {
    const amountText = row.querySelector(".budget-cost")?.textContent || "";
    const categoryText = row.querySelector(".budget-item b")?.textContent || "";
    const colorMarker = row.querySelector(".budget-color");
    const amount = Number(amountText.replace(/[^\d.]/g, ""));

    return {
      amount,
      color: colorMarker ? getComputedStyle(colorMarker).backgroundColor : "",
      label: categoryText.trim().replace(/:\s*$/, ""),
    };
  });
  const budgetGoalText = document.querySelector("#budget .heading")?.textContent || "";
  const budgetGoalMatch = budgetGoalText.match(/\$([\d,]+(?:\.\d{1,2})?)/);
  const budgetGoal = budgetGoalMatch ? Number(budgetGoalMatch[1].replace(/,/g, "")) : Number.NaN;
  const allocatedTotal = budgetSegments.reduce((sum, segment) => sum + segment.amount, 0);
  const remaining = Math.max(0, budgetGoal - allocatedTotal);
  const chartTotal = Math.max(allocatedTotal, budgetGoal);
  const chartSegments = [...budgetSegments];
  if (remaining > 0) {
    chartSegments.push({
      amount: remaining,
      color: "#cbd2d6",
      label: "Unallocated",
    });
  }
  if (
    !budgetSegments.length ||
    !Number.isFinite(budgetGoal) ||
    budgetGoal <= 0 ||
    budgetSegments.some((segment) => !Number.isFinite(segment.amount) || segment.amount <= 0 || !segment.color)
  ) {
    console.error("The budget chart requires valid budget rows and a positive budget target.");
  } else {
    const svgNamespace = "http://www.w3.org/2000/svg";
    budgetChart.replaceChildren();
    budgetChart.setAttribute(
      "aria-label",
      `Budget breakdown: ${chartSegments
        .map((segment) => `${segment.label}, $${segment.amount.toLocaleString("en-US")}`)
        .join("; ")}. Budget target: $${budgetGoal.toLocaleString("en-US")}.`
    );

    const center = 100;
    const radius = 82;
    const strokeWidth = 34;
    const circumference = 2 * Math.PI * radius;
    const gapLength = 2;
    let offset = 0;

    chartSegments.forEach((segment) => {
      const segmentLength = (segment.amount / chartTotal) * circumference;
      const visibleLength = Math.max(0, segmentLength - gapLength);
      const circle = document.createElementNS(svgNamespace, "circle");
      circle.setAttribute("cx", String(center));
      circle.setAttribute("cy", String(center));
      circle.setAttribute("r", String(radius));
      circle.setAttribute("fill", "none");
      circle.setAttribute("stroke", segment.color);
      circle.setAttribute("stroke-width", String(strokeWidth));
      circle.setAttribute("stroke-dasharray", `${visibleLength} ${circumference - visibleLength}`);
      circle.setAttribute("stroke-dashoffset", String(-offset - gapLength / 2));
      circle.setAttribute("stroke-linecap", "butt");
      circle.setAttribute("transform", `rotate(-90 ${center} ${center})`);
      circle.setAttribute("aria-hidden", "true");
      budgetChart.append(circle);
      offset += segmentLength;
    });

    if (remaining > 0) {
      const remainingAmount = document.createElementNS(svgNamespace, "text");
      remainingAmount.setAttribute("x", String(center));
      remainingAmount.setAttribute("y", "94");
      remainingAmount.setAttribute("text-anchor", "middle");
      remainingAmount.setAttribute("fill", "#52616a");
      remainingAmount.setAttribute("font-size", "16");
      remainingAmount.setAttribute("font-weight", "600");
      remainingAmount.setAttribute("font-family", "Arial, Helvetica, sans-serif");
      remainingAmount.textContent = `$${remaining.toLocaleString("en-US")}`;

      const remainingLabel = document.createElementNS(svgNamespace, "text");
      remainingLabel.setAttribute("x", String(center));
      remainingLabel.setAttribute("y", "113");
      remainingLabel.setAttribute("text-anchor", "middle");
      remainingLabel.setAttribute("fill", "#77858d");
      remainingLabel.setAttribute("font-size", "12");
      remainingLabel.setAttribute("font-family", "Arial, Helvetica, sans-serif");
      remainingLabel.textContent = "remaining";

      budgetChart.append(remainingAmount, remainingLabel);
    }
  }
}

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

const projectNav = document.querySelector(".project-nav");
if (projectNav) {
  const projectNavSpacer = projectNav.nextElementSibling;
  if (!projectNavSpacer || !projectNavSpacer.classList.contains("project-nav-spacer")) {
    console.error("The project navigation spacer is missing.");
  } else {
    let projectNavStart = 0;

    const updateProjectNavPosition = () => {
      const isStuck = window.scrollY >= projectNavStart;
      projectNav.classList.toggle("is-stuck", isStuck);
      projectNavSpacer.style.height = isStuck ? `${projectNav.offsetHeight}px` : "0px";
    };

    const updateProjectNavStart = () => {
      projectNav.classList.remove("is-stuck");
      projectNavSpacer.style.height = "0px";
      const previousPosition = projectNav.style.position;
      projectNav.style.position = "static";
      projectNavStart = 0;
      for (let element = projectNav; element; element = element.offsetParent) {
        projectNavStart += element.offsetTop;
      }
      projectNav.style.position = previousPosition;
      updateProjectNavPosition();
    };

    updateProjectNavStart();
    window.addEventListener("scroll", updateProjectNavPosition, { passive: true });
    window.addEventListener("resize", updateProjectNavStart);
  }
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
