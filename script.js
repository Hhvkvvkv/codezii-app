const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const yearElement = document.querySelector("[data-year]");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

const preloader = document.querySelector("[data-preloader]");
if (preloader) {
  window.addEventListener("load", () => {
    setTimeout(() => {
      preloader.hidden = true;
    }, 1600);
  });
}

const header = document.querySelector("[data-header]");
const progress = document.querySelector("[data-progress]");
const toTop = document.querySelector("[data-to-top]");
const parallaxElements = document.querySelectorAll("[data-parallax]");
let scrollTicking = false;

function updateScrollEffects() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;

  if (header) {
    header.classList.toggle("is-scrolled", y > 20);
  }

  if (progress) {
    progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
  }

  if (toTop) {
    toTop.classList.toggle("is-visible", y > 500);
  }

  if (!reduceMotion) {
    parallaxElements.forEach((element) => {
      const rect = element.getBoundingClientRect();
      const distance = rect.top + rect.height / 2 - window.innerHeight / 2;
      const offset = Math.max(-18, Math.min(18, distance * -0.035));
      element.style.setProperty("--parallax", `${offset}px`);
    });
  }

  scrollTicking = false;
}

window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    requestAnimationFrame(updateScrollEffects);
    scrollTicking = true;
  }
}, { passive: true });

updateScrollEffects();

if (toTop) {
  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
}

const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");

function closeNav() {
  if (!navToggle || !nav) return;
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "فتح القائمة");
  nav.classList.remove("is-open");
}

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "فتح القائمة" : "إغلاق القائمة");
    nav.classList.toggle("is-open", !isOpen);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("click", (event) => {
    if (header && !header.contains(event.target)) {
      closeNav();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNav();
    }
  });
}

const navLinks = Array.from(document.querySelectorAll(".primary-nav a[href^='#']:not(.nav-cta)"));
const navSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  navSections.forEach((section) => navObserver.observe(section));
}

const revealItems = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  revealItems.forEach((item, index) => {
    item.style.setProperty("--delay", `${(index % 4) * 90}ms`);
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

function animateCounter(element) {
  const target = Number(element.dataset.count || 0);
  const suffix = element.dataset.suffix || "";
  const duration = 1400;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

const counters = document.querySelectorAll("[data-count]");

if ("IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.6 });

  counters.forEach((counter) => counterObserver.observe(counter));
} else {
  counters.forEach((counter) => animateCounter(counter));
}

const filterButtons = document.querySelectorAll("[data-filter]");
const menuCards = document.querySelectorAll("[data-category]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    menuCards.forEach((card) => {
      card.classList.toggle("is-hidden", filter !== "all" && card.dataset.category !== filter);
    });
  });
});

const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-image]");
const lightboxCaption = document.querySelector("[data-lightbox-caption]");
const lightboxClose = document.querySelector("[data-lightbox-close]");
const galleryButtons = document.querySelectorAll(".gallery-item[data-full]");
let lastFocused = null;

function openLightbox(button) {
  if (!lightbox || !lightboxImage || !lightboxCaption) return;
  lastFocused = button;
  lightboxImage.src = button.dataset.full || "";
  lightboxImage.alt = button.querySelector("img")?.alt || "";
  lightboxCaption.textContent = button.dataset.caption || "";
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  lightboxClose?.focus();
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.style.overflow = "";
  if (lastFocused) {
    lastFocused.focus();
  }
}

galleryButtons.forEach((button) => {
  button.addEventListener("click", () => openLightbox(button));
});

lightboxClose?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox && !lightbox.hidden) {
    closeLightbox();
  }
});

const reviews = document.querySelectorAll("[data-review]");
const reviewDots = document.querySelectorAll("[data-review-index]");
const reviewPrev = document.querySelector("[data-review-prev]");
const reviewNext = document.querySelector("[data-review-next]");
const reviewsStage = document.querySelector(".reviews__stage");
let currentReview = 0;
let reviewTimer = null;

function showReview(index) {
  if (!reviews.length) return;
  currentReview = (index + reviews.length) % reviews.length;

  reviews.forEach((review, i) => {
    review.classList.toggle("is-active", i === currentReview);
  });

  reviewDots.forEach((dot, i) => {
    const active = i === currentReview;
    dot.classList.toggle("is-active", active);
    if (active) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

function startReviewTimer() {
  if (reduceMotion || reviews.length < 2) return;
  stopReviewTimer();
  reviewTimer = setInterval(() => showReview(currentReview - 1), 5500);
}

function stopReviewTimer() {
  if (reviewTimer) {
    clearInterval(reviewTimer);
    reviewTimer = null;
  }
}

reviewDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    showReview(Number(dot.dataset.reviewIndex));
    startReviewTimer();
  });
});

reviewPrev?.addEventListener("click", () => {
  showReview(currentReview + 1);
  startReviewTimer();
});

reviewNext?.addEventListener("click", () => {
  showReview(currentReview - 1);
  startReviewTimer();
});

if (reviewsStage) {
  reviewsStage.addEventListener("mouseenter", stopReviewTimer);
  reviewsStage.addEventListener("mouseleave", startReviewTimer);
  reviewsStage.addEventListener("focusin", stopReviewTimer);
  reviewsStage.addEventListener("focusout", startReviewTimer);
}

showReview(0);
startReviewTimer();

const dateInput = document.querySelector("#reserve-date");
if (dateInput) {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  dateInput.min = local.toISOString().slice(0, 10);
}

const reserveForm = document.querySelector("[data-reserve-form]");
const reserveMessage = document.querySelector("[data-form-message]");

reserveForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!reserveForm.checkValidity()) {
    reserveForm.reportValidity();
    return;
  }
  if (reserveMessage) {
    reserveMessage.textContent = "تم تسجيل طلب الحجز تجريبيًا، سن تواصل معك لتأكيد الطاولة.";
  }
  reserveForm.reset();
  if (dateInput) {
    const today = new Date();
    const local = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
    dateInput.min = local.toISOString().slice(0, 10);
  }
});

const newsletterForm = document.querySelector("[data-newsletter-form]");
const newsletterMessage = document.querySelector("[data-newsletter-message]");

newsletterForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!newsletterForm.checkValidity()) {
    newsletterForm.reportValidity();
    return;
  }
  if (newsletterMessage) {
    newsletterMessage.textContent = "تم اشتراكك بنشرة المطعم.";
  }
  newsletterForm.reset();
});
