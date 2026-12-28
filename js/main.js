/* Leveltrue — site behaviour
   1. Sticky header shadow on scroll
   2. Mobile navigation toggle
   3. Scroll-reveal animations (IntersectionObserver, reduced-motion safe)
   4. Enquiry form — opens the visitor's email app with the enquiry
      pre-written to Leveltrue. No data is stored or sent anywhere else. */
(function () {
  "use strict";

  /* 1. Header state */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 2. Mobile navigation */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* 3. Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* 4. Enquiry form (mailto) */
  var form = document.getElementById("enquiryForm");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = document.getElementById("formStatus");
      var name = form.elements["name"].value.trim();
      var email = form.elements["email"].value.trim();
      var website = form.elements["website"].value.trim();
      var service = form.elements["service"].value;
      var message = form.elements["message"].value.trim();
      if (!name || !email || !message) {
        status.textContent = "Please add your name, your email and a short message, then send again.";
        return;
      }
      var subject = "Website enquiry — " + service;
      var lines = [
        "Name: " + name,
        "Email: " + email,
        website ? "Website: " + website : null,
        "Interested in: " + service,
        "",
        message
      ].filter(Boolean);
      var href = "mailto:Harrisonnwaonicha@outlook.com"
        + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(lines.join("\n"));
      status.textContent = "Opening your email app with the enquiry ready to send…";
      window.location.href = href;
    });
  }

  /* Footer year */
  var year = document.getElementById("year");
  if (year) { year.textContent = new Date().getFullYear(); }
})();
