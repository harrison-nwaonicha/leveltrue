/* Leveltrue free website self-check. Answers stay in the current browser session. */
(function () {
  "use strict";
  var form = document.getElementById("selfCheckForm");
  if (!form) return;

  var questions = [
    { key: "journey", title: "Main customer journey", action: "Walk through the main enquiry, booking or purchase journey from start to finish. Record the exact step where it fails." },
    { key: "mobile", title: "Mobile experience", action: "Review the key pages on a real phone. Check readable text, usable controls, spacing and horizontal scrolling." },
    { key: "forms", title: "Forms and confirmations", action: "Test required fields, validation messages, successful submission and the confirmation received by the visitor." },
    { key: "links", title: "Links and buttons", action: "Check the main navigation, calls to action and important links. Replace broken or misleading destinations." },
    { key: "contact", title: "Contact details", action: "Verify phone numbers, email addresses and tap-to-call or tap-to-email behaviour on mobile." },
    { key: "keyboard", title: "Keyboard access", action: "Use Tab and Enter to operate the main navigation and forms. Make sure focus remains visible and logical." },
    { key: "content", title: "Accuracy and clarity", action: "Review prices, service details, opening hours, spelling and any claims or promises shown to visitors." },
    { key: "trust", title: "Trust information", action: "Make business identity, contact details, policies and relevant terms easy to find and understand." },
    { key: "images", title: "Images and page elements", action: "Check key pages for missing images, broken embeds, overlapping content and unexpected layout movement." },
    { key: "speed", title: "Performance", action: "Run PageSpeed Insights on important mobile and desktop pages, then review the detailed diagnostics." }
  ];

  var progress = document.getElementById("checkProgress");
  var progressCount = document.getElementById("progressCount");
  var progressHint = document.getElementById("progressHint");
  var status = document.getElementById("selfCheckStatus");
  var results = document.getElementById("selfCheckResults");
  var resultList = document.getElementById("resultList");
  var lastReport = null;

  function selectedCount() {
    return questions.filter(function (q) { return form.querySelector('input[name="' + q.key + '"]:checked'); }).length;
  }

  function updateProgress() {
    var count = selectedCount();
    progress.value = count;
    progressCount.textContent = count + " of " + questions.length + " answered";
    progressHint.textContent = count === questions.length ? "Ready to build your summary." : "Work through each question.";
  }

  form.addEventListener("change", updateProgress);
  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      updateProgress();
      results.hidden = true;
      status.textContent = "Your answers have been cleared.";
      status.className = "form-status";
      lastReport = null;
    }, 0);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var unanswered = questions.filter(function (q) { return !form.querySelector('input[name="' + q.key + '"]:checked'); });
    if (unanswered.length) {
      status.textContent = "Please answer all 10 questions. You can choose “Not sure” if you have not checked an item.";
      status.className = "form-status error";
      var first = form.querySelector('input[name="' + unanswered[0].key + '"]');
      if (first) first.focus();
      return;
    }

    var answers = questions.map(function (q) {
      var input = form.querySelector('input[name="' + q.key + '"]:checked');
      return { key: q.key, title: q.title, action: q.action, value: input.value };
    });
    var counts = {
      yes: answers.filter(function (a) { return a.value === "yes"; }).length,
      no: answers.filter(function (a) { return a.value === "no"; }).length,
      unsure: answers.filter(function (a) { return a.value === "unsure"; }).length
    };
    lastReport = { answers: answers, counts: counts, website: document.getElementById("websiteUrl").value.trim(), created: new Date() };
    document.getElementById("countYes").textContent = counts.yes;
    document.getElementById("countNo").textContent = counts.no;
    document.getElementById("countUnsure").textContent = counts.unsure;
    var intro = counts.no
      ? "You marked " + counts.no + " item" + (counts.no === 1 ? "" : "s") + " as needing attention. Start with those, then verify anything you have not checked."
      : counts.unsure
        ? "You did not mark any item as failing, but " + counts.unsure + " still need checking. Treat those as unknown rather than assuming they work."
        : "You marked all ten items as working. These are self-reported answers, not an independent QA result.";
    document.getElementById("resultIntro").textContent = intro;
    resultList.textContent = "";
    answers.filter(function (a) { return a.value !== "yes"; }).forEach(function (a) {
      var li = document.createElement("li");
      var heading = document.createElement("strong");
      var label = document.createElement("span");
      var action = document.createElement("p");
      heading.textContent = a.title;
      label.className = "result-status " + (a.value === "no" ? "needs-attention" : "not-checked");
      label.textContent = a.value === "no" ? "Needs attention" : "Not yet checked";
      action.textContent = a.action;
      li.appendChild(heading);
      li.appendChild(label);
      li.appendChild(action);
      resultList.appendChild(li);
    });
    if (!resultList.children.length) {
      var li = document.createElement("li");
      li.textContent = "No follow-up items were selected. Consider repeating the review after significant website changes.";
      resultList.appendChild(li);
    }
    results.hidden = false;
    status.textContent = "Your summary is ready below.";
    status.className = "form-status success";
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  var pageSpeedButton = document.getElementById("pageSpeedButton");
  var pageSpeedStatus = document.getElementById("pageSpeedStatus");
  pageSpeedButton.addEventListener("click", function () {
    var raw = document.getElementById("websiteUrl").value.trim();
    if (!raw) {
      pageSpeedStatus.textContent = "Enter your website address first.";
      pageSpeedStatus.className = "form-status error";
      document.getElementById("websiteUrl").focus();
      return;
    }
    try {
      var url = new URL(raw);
      if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Invalid protocol");
      var target = "https://pagespeed.web.dev/analysis?url=" + encodeURIComponent(url.href);
      window.open(target, "_blank", "noopener,noreferrer");
      pageSpeedStatus.textContent = "PageSpeed Insights opened in a new tab.";
      pageSpeedStatus.className = "form-status success";
    } catch (error) {
      pageSpeedStatus.textContent = "Enter a complete website address beginning with https:// or http://.";
      pageSpeedStatus.className = "form-status error";
    }
  });

  document.getElementById("printSummary").addEventListener("click", function () {
    if (!lastReport) return;
    window.print();
  });

  updateProgress();
})();
