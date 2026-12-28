/* Leveltrue — accessible navigation and enquiry handling */
(function () {
  "use strict";

  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

  function closeMenu() {
    if (!toggle || !nav) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (nav.classList.contains("open") &&
          !nav.contains(event.target) &&
          !toggle.contains(event.target)) closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 721px)").matches) closeMenu();
    });
  }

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
        status.textContent = "Please complete your name, email address and message.";
        return;
      }

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        status.textContent = "Please enter a valid email address.";
        form.elements["email"].focus();
        return;
      }

      if (website && !/^https?:\/\//i.test(website)) {
        status.textContent = "Please include https:// at the start of your website address.";
        form.elements["website"].focus();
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

      status.textContent = "Opening your email app with the enquiry ready to send. Your message is not sent until you press Send in your email app.";
      window.location.href = "mailto:Harrisonnwaonicha@outlook.com"
        + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(lines.join("\n"));
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
