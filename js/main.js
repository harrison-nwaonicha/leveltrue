/* Leveltrue — site behaviour
   1. Mobile navigation toggle
   2. Enquiry form — opens the visitor's email app with the enquiry
      pre-written to Leveltrue. No data is stored or sent anywhere else.
   3. Footer year */
(function () {
  "use strict";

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
      window.location.href = "mailto:Harrisonnwaonicha@outlook.com"
        + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(lines.join("\n"));
      status.textContent = "Opening your email app with the enquiry ready to send…";
    });
  }

  var year = document.getElementById("year");
  if (year) { year.textContent = new Date().getFullYear(); }
})();
