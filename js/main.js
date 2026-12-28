/* Leveltrue — site behaviour
   1. Mobile navigation toggle
   2. Scroll-reveal animations (IntersectionObserver, reduced-motion safe)
   3. Demonstration enquiry form — validates input and explains clearly
      that nothing is sent. No backend is connected. */

(function () {
  "use strict";

  /* 1. Mobile navigation */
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

  /* 2. Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(function (el) { observer.observe(el); });
    /* Safety net: never leave content hidden if the observer misfires. */
    window.setTimeout(function () {
      revealEls.forEach(function (el) { el.classList.add("visible"); });
    }, 2500);
  }

  /* 3. Demonstration form */
  var form = document.getElementById("enquiryForm");
  var status = document.getElementById("formStatus");
  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = document.getElementById("f-name").value.trim();
      var email = document.getElementById("f-email").value.trim();
      var message = document.getElementById("f-message").value.trim();
      var emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailLooksValid || !message) {
        status.textContent = "Please complete your name, a valid email address and a short message.";
        status.className = "form-status error";
        return;
      }

      /* DEMONSTRATION ONLY: no data leaves the browser. At launch this
         handler is replaced by a POST to a real form endpoint. */
      status.textContent = "Thank you, " + name + " — but please note this demonstration form is not connected to a mailbox, so nothing has been sent. Please email Harrisonnwaonicha@outlook.com instead and we will reply from there.";
      status.className = "form-status ok";
      form.reset();
    });
  }
})();
