/* ==========================================================================
   Claudia's Cleaning Services — premium edition v2 — script.js
   Vanilla JS, no dependencies.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Sticky nav shadow on scroll ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (window.scrollY > 8) {
      nav.classList.add("is-scrolled");
    } else {
      nav.classList.remove("is-scrolled");
    }
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  var navBurger = document.getElementById("navBurger");
  var navLinks = document.getElementById("navLinks");

  navBurger.addEventListener("click", function () {
    var isOpen = navLinks.classList.toggle("is-open");
    navBurger.setAttribute("aria-expanded", String(isOpen));
    navBurger.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("is-open");
      navBurger.setAttribute("aria-expanded", "false");
      navBurger.setAttribute("aria-label", "Open menu");
    });
  });

  /* ---------- Hero entrance (single orchestrated moment) ---------- */
  var heroCopy = document.getElementById("heroCopy");
  window.requestAnimationFrame(function () {
    setTimeout(function () {
      heroCopy.classList.add("is-in");
    }, 120);
  });

  /* ---------- Scroll reveal for sections, staggered within each grid ---------- */
  // Any group of .reveal elements that share a direct parent get a
  // staggered delay via the --i custom property (see .reveal transition-delay).
  var revealGroups = {};
  document.querySelectorAll(".reveal").forEach(function (el) {
    var parent = el.parentElement;
    if (!revealGroups[parent] ) { /* noop, using array below instead */ }
  });
  // Build stagger index per parent container
  var parents = new Set();
  document.querySelectorAll(".reveal").forEach(function (el) {
    parents.add(el.parentElement);
  });
  parents.forEach(function (parent) {
    var siblings = Array.prototype.filter.call(parent.children, function (c) {
      return c.classList.contains("reveal");
    });
    siblings.forEach(function (el, i) {
      el.style.setProperty("--i", i);
    });
  });

  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Animated stat counters ---------- */
  var statEls = document.querySelectorAll(".stat-num");
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-target")) || 0;
    var decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1400;
    var start = null;

    function step(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      // ease-out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = value.toFixed(decimals) + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals) + suffix;
      }
    }
    window.requestAnimationFrame(step);
  }

  if (statEls.length && "IntersectionObserver" in window) {
    var statObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    statEls.forEach(function (el) { statObserver.observe(el); });
  } else {
    statEls.forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-target")) || 0;
      var decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;
      el.textContent = target.toFixed(decimals) + (el.getAttribute("data-suffix") || "");
    });
  }

  /* ---------- Before / After drag-to-reveal sliders ---------- */
  // Fixed-size clip reveal: the "before" image is always rendered at
  // 100% of the frame (same as "after"); only its clip-path changes, so
  // neither image is ever scaled, stretched, or re-rendered at a
  // different size while dragging.
  document.querySelectorAll("[data-ba]").forEach(function (slider) {
    var frame = slider.querySelector(".ba-frame");
    var beforeImg = slider.querySelector(".ba-img-before");
    var line = slider.querySelector(".ba-line");
    var range = slider.querySelector(".ba-range");

    function setPosition(percent) {
      percent = Math.max(0, Math.min(100, percent));
      beforeImg.style.clipPath = "inset(0 " + (100 - percent) + "% 0 0)";
      line.style.left = percent + "%";
      range.value = percent;
    }

    range.addEventListener("input", function () {
      setPosition(parseFloat(range.value));
    });

    var dragging = false;

    function percentFromEvent(evt) {
      var rect = frame.getBoundingClientRect();
      var clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
      var x = clientX - rect.left;
      return (x / rect.width) * 100;
    }

    function startDrag(evt) {
      frame.classList.remove("hinting");
      frame.classList.add("dragging"); // disables transition for 1:1 tracking
      dragging = true;
      setPosition(percentFromEvent(evt));
    }
    function endDrag() {
      dragging = false;
      frame.classList.remove("dragging");
    }

    frame.addEventListener("mousedown", startDrag);
    window.addEventListener("mousemove", function (evt) {
      if (dragging) setPosition(percentFromEvent(evt));
    });
    window.addEventListener("mouseup", endDrag);

    frame.addEventListener("touchstart", startDrag, { passive: true });
    frame.addEventListener("touchmove", function (evt) {
      if (dragging) setPosition(percentFromEvent(evt));
    }, { passive: true });
    frame.addEventListener("touchend", endDrag);

    // One-time "this is draggable" hint: nudge the divider left-right
    // shortly after the slider scrolls into view, then settle back to 50%.
    if ("IntersectionObserver" in window) {
      var hintObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            frame.classList.add("hinting");
            setTimeout(function () { setPosition(38); }, 250);
            setTimeout(function () { setPosition(62); }, 900);
            setTimeout(function () { setPosition(50); }, 1550);
            setTimeout(function () { frame.classList.remove("hinting"); }, 2200);
            hintObserver.unobserve(frame);
          }
        });
      }, { threshold: 0.5 });
      hintObserver.observe(frame);
    }
  });

  /* ---------- Testimonial carousel (autoplay, pause on hover) ---------- */
  var track = document.getElementById("carouselTrack");
  var dotsWrap = document.getElementById("carouselDots");
  var prevBtn = document.getElementById("carouselPrev");
  var nextBtn = document.getElementById("carouselNext");
  var carouselEl = document.getElementById("carousel");

  if (track) {
    var slides = Array.prototype.slice.call(track.children);
    var current = 0;
    var autoplayTimer = null;

    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", "Go to review " + (i + 1));
      dot.addEventListener("click", function () {
        goTo(i);
        restartAutoplay();
      });
      dotsWrap.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsWrap.children);

    function render() {
      track.style.transform = "translateX(-" + current * 100 + "%)";
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === current);
      });
    }

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      render();
    }

    prevBtn.addEventListener("click", function () { goTo(current - 1); restartAutoplay(); });
    nextBtn.addEventListener("click", function () { goTo(current + 1); restartAutoplay(); });

    function startAutoplay() {
      autoplayTimer = setInterval(function () { goTo(current + 1); }, 6000);
    }
    function stopAutoplay() {
      clearInterval(autoplayTimer);
    }
    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    // Pause on hover / focus so readers aren't fighting an auto-advance
    carouselEl.addEventListener("mouseenter", stopAutoplay);
    carouselEl.addEventListener("mouseleave", startAutoplay);
    carouselEl.addEventListener("focusin", stopAutoplay);
    carouselEl.addEventListener("focusout", startAutoplay);

    render();
    startAutoplay();
  }

  /* ---------- Pricing cards -> pre-fill and jump to the quote form ---------- */
  document.querySelectorAll(".price-card [data-service]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var serviceSelect = document.getElementById("service");
      var value = btn.getAttribute("data-service");
      if (serviceSelect && value) {
        serviceSelect.value = value;
      }
      var contactSection = document.getElementById("contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* ---------- Floating sticky "Get a Free Quote" CTA ---------- */
  var floatingCta = document.getElementById("floatingCta");
  var heroSection = document.getElementById("top");

  if (floatingCta && heroSection && "IntersectionObserver" in window) {
    var ctaObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          // Show the floating CTA once the hero has scrolled mostly out of view
          floatingCta.classList.toggle("is-visible", !entry.isIntersecting);
        });
      },
      { threshold: 0, rootMargin: "-70% 0px 0px 0px" }
    );
    ctaObserver.observe(heroSection);
  }

  /* ---------- Contact / quote form ---------- */
  // PLACEHOLDER SUBMIT HANDLER:
  // Validates and shows a client-side confirmation only. Replace the body
  // of this handler with a real submission (fetch() to a serverless
  // function, Formspree endpoint, or your CRM's lead API) before launch.
  var form = document.getElementById("quoteForm");
  var status = document.getElementById("formStatus");

  form.addEventListener("submit", function (evt) {
    evt.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var name = document.getElementById("name").value.trim();

    // ---- Replace this block with real submission logic ----
    // Example:
    // fetch("https://your-endpoint.example.com/quote", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(Object.fromEntries(new FormData(form)))
    // });

    status.textContent =
      "Thanks" + (name ? ", " + name.split(" ")[0] : "") +
      "! Your request has been received — we'll follow up within one business day.";
    form.reset();
  });

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
