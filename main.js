const audio = document.getElementById("audioPlayer");
const loader = document.getElementById("preloader");
const backToTopButton = document.getElementById("backtotopbutton");
const mobileToggleMenu = document.getElementById("mobiletogglemenu");
const visualModeSwitch = document.getElementById("switchforvisualmode");
const visualModeLabel = document.getElementById("labelforvisualmode");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const burgerBars = [
  document.getElementById("burger-bar1"),
  document.getElementById("burger-bar2"),
  document.getElementById("burger-bar3"),
];
const sections = document.querySelectorAll("section");
const navItems = document.querySelectorAll(".navbar .navbar-tabs .navbar-tabs-ul li");
const mobileNavItems = document.querySelectorAll(".mobiletogglemenu .mobile-navbar-tabs-ul li");

// Set once Lenis is initialized (desktop pointer, no reduced-motion preference).
// Everywhere else checks this instead of re-testing media queries, and falls
// back to native scrolling when it's null so behaviour is unchanged for
// touch/reduced-motion visitors or if the CDN script fails to load.
let lenis = null;

function playpause() {
  const soundSwitch = document.getElementById("switchforsound");

  if (!audio || !soundSwitch) return;

  if (soundSwitch.checked) {
    audio.play().catch(() => {
      soundSwitch.checked = false;
    });
  } else {
    audio.pause();
  }
}

const VISUAL_MODE_KEY = "visual-mode";

function setVisualMode(isLightMode, persist = true) {
  document.body.classList.toggle("light-mode", isLightMode);
  document.documentElement.style.colorScheme = isLightMode ? "light" : "dark";

  document.querySelectorAll(".needtobeinvert").forEach((element) => {
    element.classList.toggle("invertapplied", isLightMode);
  });

  const profileImage = document.querySelector(".dp img");

  if (profileImage) {
    profileImage.src = "src/webp/about-me-img1.webp";
  }

  if (visualModeSwitch) {
    visualModeSwitch.checked = isLightMode;
  }

  if (visualModeLabel) {
    visualModeLabel.setAttribute("aria-pressed", String(isLightMode));
  }

  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", isLightMode ? "#ece7e1" : "#000");
  }

  if (persist) {
    try {
      localStorage.setItem(VISUAL_MODE_KEY, isLightMode ? "light" : "dark");
    } catch (e) { }
  }
}

function visualmode() {
  setVisualMode(!document.body.classList.contains("light-mode"));
}

function initVisualMode() {
  setVisualMode(document.body.classList.contains("light-mode"), false);
}

function hamburgerMenu() {
  const opening = !document.body.classList.contains("stopscrolling");
  document.body.classList.toggle("stopscrolling");
  mobileToggleMenu?.classList.toggle("show-toggle-menu");
  burgerBars[0]?.classList.toggle("hamburger-animation1");
  burgerBars[1]?.classList.toggle("hamburger-animation2");
  burgerBars[2]?.classList.toggle("hamburger-animation3");

  // body's overflow:hidden alone doesn't stop Lenis, which intercepts wheel
  // input directly rather than relying on the page's own scroll container.
  if (opening) {
    lenis?.stop();
  } else {
    lenis?.start();
  }
}

function hidemenubyli() {
  document.body.classList.remove("stopscrolling");
  mobileToggleMenu?.classList.remove("show-toggle-menu");
  burgerBars[0]?.classList.remove("hamburger-animation1");
  burgerBars[1]?.classList.remove("hamburger-animation2");
  burgerBars[2]?.classList.remove("hamburger-animation3");
  lenis?.start();
}

// Routes through Lenis when it's active so programmatic jumps share the same
// easing as wheel-driven scrolling, and fall back to native smooth-scroll
// otherwise (touch, reduced motion, or the CDN script failing to load).
function smoothScrollTo(top) {
  if (lenis) {
    lenis.scrollTo(top, { duration: 1.1 });
  } else {
    window.scrollTo({ top, behavior: "smooth" });
  }
}

// Goes up whenever the visitor scrolls, clicks or presses a key, or a new jump
// starts. Section jumps compare it so they never pull the visitor back.
let scrollIntent = 0;

["wheel", "touchstart", "pointerdown", "keydown"].forEach((type) => {
  window.addEventListener(type, () => { scrollIntent++; }, { passive: true, capture: true });
});

function scrolltoTopfunction() {
  scrollIntent++;
  smoothScrollTo(0);
}

// getBoundingClientRect() includes the translateY that AOS applies before an
// element animates in, which would make a scroll target overshoot by the
// animation distance. offsetTop ignores transforms, so accumulate it instead.
function documentTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) {
    top += node.offsetTop;
  }
  return top;
}

// Runs the callback once scrolling has stopped, or after a hard timeout.
function onScrollSettled(callback) {
  const started = performance.now();
  let lastY = -1;
  let stillFrames = 0;

  const tick = () => {
    const y = Math.round(window.scrollY);

    if (y === lastY) {
      stillFrames++;
    } else {
      stillFrames = 0;
      lastY = y;
    }

    if (stillFrames >= 6 || performance.now() - started > 3000) {
      callback();
      return;
    }

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

// Sections carry a large padding-top, so their top edge sits well above the
// visible heading. Jumping to the raw anchor therefore parks the heading far
// down the viewport with the previous section still showing. Aim at the heading
// instead, offset by the fixed navbar.
function scrollToSection(id) {
  const section = document.getElementById(id);
  if (!section) return;

  const intent = ++scrollIntent;

  if (id === "home") {
    smoothScrollTo(0);
    return;
  }

  const navbar = document.getElementById("navbar");
  const anchor = section.querySelector(".section-heading") || section;
  const targetTop = () => {
    // The bar floats below the top of the screen, so its bottom edge is what
    // the heading has to clear, not its height.
    const navBottom = navbar ? navbar.getBoundingClientRect().bottom : 0;
    return Math.max(0, documentTop(anchor) - navBottom - 24);
  };

  smoothScrollTo(targetTop());

  // Lazy-loaded images further down carry no intrinsic size, so the page height
  // changes while the scroll is still running and the heading drifts off mark.
  // Re-measure once things stop moving and nudge back into place.
  let attempts = 0;
  const correct = () => {
    if (attempts >= 3 || intent !== scrollIntent) return;
    attempts++;

    const target = targetTop();
    if (Math.abs(window.scrollY - target) <= 4) return;

    smoothScrollTo(target);
    onScrollSettled(correct);
  };

  onScrollSettled(correct);
}

// Netlify's notification subject field cannot reference submitted values, so the
// hidden "subject" input is filled in here instead. Falls back to the static
// value already in the markup if this never runs.
function initContactSubject() {
  const form = document.querySelector("form.contact-form");
  const subject = form?.querySelector('input[name="subject"]');
  if (!form || !subject) return;

  form.addEventListener("submit", () => {
    const name = form.querySelector("#contact-name")?.value.trim();
    const budget = form.querySelector("#contact-budget")?.value.trim();
    if (!name) return;

    subject.value = budget
      ? `New project enquiry from ${name} (${budget})`
      : `New project enquiry from ${name}`;
  });
}

function initAnchorLinks() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href").slice(1);
      if (!id || !document.getElementById(id)) return;

      event.preventDefault();
      // Let the mobile menu close (it unlocks body scrolling) before scrolling.
      requestAnimationFrame(() => scrollToSection(id));
      history.pushState(null, "", `#${id}`);
    });
  });

  // Same correction when the page is opened directly on an anchor.
  if (window.location.hash.length > 1) {
    const id = window.location.hash.slice(1);
    const intent = scrollIntent;
    window.addEventListener("load", () => {
      setTimeout(() => {
        if (intent === scrollIntent) scrollToSection(id);
      }, 120);
    });
  }
}

function updateActiveNav() {
  let currentSection = "";

  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 200) {
      currentSection = section.getAttribute("id");
    }
  });

  mobileNavItems.forEach((item) => {
    item.classList.toggle(
      "activeThismobiletab",
      item.classList.contains(currentSection)
    );
  });

  navItems.forEach((item) => {
    item.classList.toggle("activeThistab", item.classList.contains(currentSection));
  });
}

function updateBackToTopButton() {
  if (!backToTopButton) return;

  backToTopButton.style.display = window.scrollY > 400 ? "block" : "none";
}

function handleScroll() {
  updateActiveNav();
  updateBackToTopButton();
}

function initPreloader() {
  if (loader) {
    loader.style.display = "none";
  }

  document.querySelector(".hey")?.classList.add("popup");
}

// Eased, momentum-style scrolling instead of the browser's instant jump.
// Skipped for reduced-motion (eased scroll is a known vestibular trigger) and
// for touch/coarse pointers: phones and tablets already have smooth native
// momentum scrolling, and layering this on top typically fights it rather
// than improving it. (pointer: fine) targets mouse/trackpad input specifically.
function initLenis() {
  if (typeof Lenis === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;

  lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: true,
  });

  // Lenis owns the easing now; the CSS scroll-behavior:smooth on <html> would
  // otherwise apply its own easing on top of Lenis's for anchor jumps and
  // double up the motion.
  document.documentElement.style.scrollBehavior = "auto";

  // updateActiveNav()/updateBackToTopButton() read window.scrollY directly, so
  // it doesn't matter which event calls them. This is the documented, reliable
  // way to keep that logic driven under Lenis; the native listener registered
  // below stays in place too as a harmless, idempotent fallback.
  lenis.on("scroll", handleScroll);
}

function initFooterPupils() {
  const pupils = Array.from(document.getElementsByClassName("footer-pupil"));
  if (!pupils.length) return;

  const pupilStartPoint = -10;
  const pupilRangeX = 20;
  const pupilRangeY = 15;
  let mouseXEndPoint = window.innerWidth;
  let mouseYEndPoint = window.innerHeight;

  window.addEventListener("mousemove", (event) => {
    const fracXValue = event.clientX / mouseXEndPoint;
    const fracYValue = event.clientY / mouseYEndPoint;
    const translateX = pupilStartPoint + fracXValue * pupilRangeX;
    const translateY = pupilStartPoint + fracYValue * pupilRangeY;

    pupils.forEach((pupil) => {
      pupil.style.transform = `translate(${translateX}px, ${translateY}px)`;
    });
  });

  window.addEventListener("resize", () => {
    mouseXEndPoint = window.innerWidth;
    mouseYEndPoint = window.innerHeight;
  });
}

function initTextRotation() {
  const elements = document.getElementsByClassName("txt-rotate");

  Array.from(elements).forEach((element) => {
    const toRotate = element.getAttribute("data-rotate");
    const period = element.getAttribute("data-period");

    if (toRotate) {
      new TxtRotate(element, JSON.parse(toRotate), period);
    }
  });
}

function initCursor() {
  const cursorInner = document.getElementById("cursor-inner");
  const cursorOuter = document.getElementById("cursor-outer");
  const interactiveElements = document.querySelectorAll("a,label,button,[data-project-url]");

  if (!cursorInner || !cursorOuter) return;

  document.addEventListener("mousemove", (event) => {
    const posX = `${event.clientX}px`;
    const posY = `${event.clientY}px`;

    cursorInner.style.left = posX;
    cursorInner.style.top = posY;
    cursorOuter.style.left = posX;
    cursorOuter.style.top = posY;

    cursorOuter.animate(
      {
        left: posX,
        top: posY,
      },
      { duration: 500, fill: "forwards" }
    );
  });

  interactiveElements.forEach((element) => {
    element.addEventListener("mouseenter", () => {
      cursorInner.classList.add("hover");
      cursorOuter.classList.add("hover");
    });

    element.addEventListener("mouseleave", () => {
      cursorInner.classList.remove("hover");
      cursorOuter.classList.remove("hover");
    });
  });
}

function initProjectCards() {
  document.querySelectorAll("[data-project-url]").forEach((card) => {
    const openProject = () => {
      window.open(card.dataset.projectUrl, "_blank", "noopener,noreferrer");
    };

    card.addEventListener("mouseenter", () => {
      card.classList.add("project-card-active");
    });

    card.addEventListener("mouseleave", () => {
      card.classList.remove("project-card-active");
    });

    card.addEventListener("focusin", () => {
      card.classList.add("project-card-active");
    });

    card.addEventListener("focusout", () => {
      card.classList.remove("project-card-active");
    });

    card.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      openProject();
    });

    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openProject();
    });
  });
}

function initTechStackMarquee() {
  const primaryStack = document.querySelector(".tech-stack-wrapper");
  if (!primaryStack || primaryStack.dataset.marqueeReady === "true") return;

  const createReverseStack = () => {
    const reverseStack = primaryStack.cloneNode(true);
    reverseStack.classList.add("tech-stack-wrapper-reverse");
    reverseStack.setAttribute("aria-hidden", "true");

    reverseStack.querySelectorAll("[data-aos]").forEach((item) => item.removeAttribute("data-aos"));
    primaryStack.insertAdjacentElement("afterend", reverseStack);

    return reverseStack;
  };

  const setupStack = (stack, direction = -1) => {
    const originalItems = Array.from(stack.children);

    originalItems.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.removeAttribute("data-aos");
      stack.appendChild(clone);
    });

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let sequenceWidth = 0;
    let offset = 0;
    let velocity = 0;
    let targetVelocity = 0;
    let isPaused = false;
    let lastTimestamp = null;

    const updateMeasurements = () => {
      const firstItem = stack.children[0];
      const firstClone = stack.children[originalItems.length];
      sequenceWidth = firstItem && firstClone ? firstClone.offsetLeft - firstItem.offsetLeft : stack.scrollWidth / 2;
      targetVelocity = sequenceWidth / 58;
      offset = sequenceWidth ? ((offset % sequenceWidth) + sequenceWidth) % sequenceWidth : 0;
    };

    const setPaused = (paused) => {
      isPaused = paused;
      stack.classList.toggle("tech-stack-marquee-paused", paused);
    };

    const animate = (timestamp) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }

      const deltaTime = Math.max(0, timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      const target = isPaused ? 0 : targetVelocity;
      const easingFactor = 1 - Math.exp(-deltaTime / 0.28);
      velocity += (target - velocity) * easingFactor;

      if (sequenceWidth > 0) {
        offset = ((offset + velocity * deltaTime) % sequenceWidth + sequenceWidth) % sequenceWidth;
        const translateX = direction < 0 ? -offset : offset - sequenceWidth;
        stack.style.transform = `translate3d(${translateX}px, 0, 0)`;
      }

      requestAnimationFrame(animate);
    };

    stack.dataset.marqueeReady = "true";
    stack.classList.add("tech-stack-marquee-ready");

    if (prefersReducedMotion) {
      stack.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    updateMeasurements();
    if (sequenceWidth > 0 && direction > 0) {
      stack.style.transform = `translate3d(${-sequenceWidth}px, 0, 0)`;
    }

    stack.addEventListener("pointerenter", () => setPaused(true));
    stack.addEventListener("pointerleave", () => setPaused(false));
    stack.addEventListener("focusin", () => setPaused(true));
    stack.addEventListener("focusout", () => setPaused(false));

    if (window.ResizeObserver) {
      new ResizeObserver(updateMeasurements).observe(stack);
    } else {
      window.addEventListener("resize", updateMeasurements);
    }

    requestAnimationFrame(animate);
  };

  const reverseStack = createReverseStack();

  setupStack(primaryStack, -1);
  setupStack(reverseStack, 1);
}

function initProjectScrollStack() {
  const stack = document.querySelector(".project-boxes-div");
  const cards = Array.from(stack?.querySelectorAll(":scope > .project-box-wrapper") || []);

  if (!stack || cards.length < 2) return;

  stack.classList.add("project-scroll-stack");

  cards.forEach((card, index) => {
    card.removeAttribute("data-aos");
    card.classList.add("project-stack-card");
    card.style.setProperty("--project-stack-index", index + 1);
  });

  // The last card needs somewhere to travel before its sticky range ends. Neither
  // padding on the stack nor margin on the card extends that range, so append a
  // real sibling box; without it the final card scrolls straight past the dock
  // position and into the next section.
  if (!stack.querySelector(":scope > .project-stack-runway")) {
    const runway = document.createElement("div");
    runway.className = "project-stack-runway";
    runway.setAttribute("aria-hidden", "true");
    stack.appendChild(runway);
  }
}

const TxtRotate = function (el, toRotate, period) {
  this.toRotate = toRotate;
  this.el = el;
  this.loopNum = 0;
  this.period = parseInt(period, 10) || 2000;
  // Resume from the server-rendered fallback text instead of wiping it and
  // retyping from scratch, so there is no flash on load.
  const initial = el.textContent.trim();
  this.txt = toRotate.indexOf(initial) === 0 ? initial : "";
  this.isDeleting = false;
  this.tick();
};

TxtRotate.prototype.tick = function () {
  const currentIndex = this.loopNum % this.toRotate.length;
  const fullText = this.toRotate[currentIndex];

  if (this.isDeleting) {
    this.txt = fullText.substring(0, this.txt.length - 1);
  } else {
    this.txt = fullText.substring(0, this.txt.length + 1);
  }

  this.el.innerHTML = `<span class="wrap">${this.txt}</span>`;

  let delta = 200 - Math.random() * 100;

  if (this.isDeleting) {
    delta /= 2;
  }

  if (!this.isDeleting && this.txt === fullText) {
    delta = this.period;
    this.isDeleting = true;
  } else if (this.isDeleting && this.txt === "") {
    this.isDeleting = false;
    this.loopNum++;
    delta = 500;
  }

  setTimeout(() => {
    this.tick();
  }, delta);
};

window.addEventListener("load", () => {
  initPreloader();
  initTextRotation();
});

window.addEventListener("scroll", handleScroll, { passive: true });

visualModeSwitch?.addEventListener("change", () => {
  setVisualMode(visualModeSwitch.checked);
});

visualModeLabel?.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  visualmode();
});

initVisualMode();
initLenis();
initAnchorLinks();
initContactSubject();
initFooterPupils();
initCursor();
initProjectCards();
initProjectScrollStack();
initTechStackMarquee();
handleScroll();

console.log(
  "%c Designed and Developed by Waghib Ahmad ",
  "background-image: linear-gradient(90deg,#8000ff,#6bc5f8); color: white;font-weight:900;font-size:1rem; padding:20px;"
);

// Keeps the copyright year current; the HTML holds a fallback.
document.querySelectorAll(".footer-year").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

// Some networks block cdn.zanderio.ai, which leaves the chat agent without its
// picture. The widget gets the picture's address from its "bootstrap" request,
// so point that address at this site instead (proxied in _redirects). Must run
// before the widget script loads.
(function serveAgentPictureFromSite() {
  const blocked = "https://cdn.zanderio.ai/assets/tnt_zjQfkI3ph5bzcdnrmzn3Ylom/";
  const ours = `${window.location.origin}/zanderio-assets/`;
  const originalFetch = window.fetch;

  window.fetch = async function (...args) {
    const response = await originalFetch.apply(this, args);
    if (!response.ok || !response.url.endsWith("/v1/widget/bootstrap")) return response;

    try {
      const body = await response.clone().text();
      return new Response(body.replaceAll(blocked, ours), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    } catch (e) {
      return response;
    }
  };
})();
