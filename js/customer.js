/* Leveltrue customer acquisition frontend */
(function () {
  "use strict";
  var cfg = window.LEVELTRUE_CONFIG || {};
  var configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.SUPABASE_URL || "") &&
    cfg.SUPABASE_ANON_KEY && cfg.SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY";

  function setStatus(node, message, kind) {
    if (!node) return;
    node.textContent = message;
    node.className = "form-status" + (kind ? " " + kind : "");
  }
  function functionUrl(name) {
    return cfg.SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/" + name;
  }
  async function invoke(name, payload) {
    if (!configured) throw new Error("The secure form service has not been connected yet. Please email orders@leveltrue.co.uk while setup is completed.");
    var response = await fetch(functionUrl(name), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": cfg.SUPABASE_ANON_KEY,
        "Authorization": "Bearer " + cfg.SUPABASE_ANON_KEY
      },
      body: JSON.stringify(payload)
    });
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(data.error || "We could not complete that request. Please try again or email us directly.");
    return data;
  }

  var enquiry = document.querySelector("[data-enquiry-form]");
  if (enquiry) {
    var enquiryParams = new URLSearchParams(window.location.search);
    var websitePrefill = enquiryParams.get("website");
    var servicePrefill = enquiryParams.get("service");
    var messagePrefill = enquiryParams.get("message");
    if (websitePrefill && enquiry.elements["website"]) enquiry.elements["website"].value = websitePrefill;
    if (servicePrefill && enquiry.elements["service"]) {
      var serviceField = enquiry.elements["service"];
      var matchedOption = Array.prototype.find.call(serviceField.options, function (option) {
        return option.value === servicePrefill || option.text === servicePrefill;
      });
      if (matchedOption) serviceField.value = matchedOption.value;
    }
    if (messagePrefill && enquiry.elements["message"]) enquiry.elements["message"].value = messagePrefill;

    enquiry.addEventListener("submit", async function (event) {
      event.preventDefault();
      var button = enquiry.querySelector('button[type="submit"]');
      var status = document.getElementById("formStatus");
      var values = new FormData(enquiry);
      var payload = {
        name: String(values.get("name") || "").trim(),
        email: String(values.get("email") || "").trim(),
        website: String(values.get("website") || "").trim(),
        service: String(values.get("service") || "").trim(),
        message: String(values.get("message") || "").trim(),
        company_fax: String(values.get("company_fax") || "").trim()
      };
      if (!payload.name || !payload.email || !payload.message) {
        setStatus(status, "Please complete your name, email address and message.", "error");
        return;
      }
      button.disabled = true;
      button.textContent = "Sending…";
      setStatus(status, "Sending your enquiry securely…");
      try {
        var result = await invoke("submit-enquiry", payload);
        setStatus(status, result.notification_sent
          ? "Thank you. Your enquiry has been received. We will reply using the email address you provided."
          : "Your enquiry has been recorded, but the email notification could not be sent. Please also email orders@leveltrue.co.uk.", "success");
        enquiry.reset();
      } catch (error) {
        setStatus(status, error.message, "error");
      } finally {
        button.disabled = false;
        button.textContent = "Send enquiry";
      }
    });
  }

  var booking = document.querySelector("[data-booking-form]");
  if (booking) {
    if (new URLSearchParams(window.location.search).get("cancelled") === "1") {
      setStatus(document.getElementById("bookingStatus"), "Checkout was cancelled. No payment has been confirmed. You can review your details and try again when ready.", "");
    }
    booking.addEventListener("submit", async function (event) {
      event.preventDefault();
      var button = booking.querySelector('button[type="submit"]');
      var status = document.getElementById("bookingStatus");
      var values = new FormData(booking);
      var payload = {
        name: String(values.get("name") || "").trim(),
        email: String(values.get("email") || "").trim(),
        company: String(values.get("company") || "").trim(),
        website: String(values.get("website") || "").trim(),
        key_journey: String(values.get("key_journey") || "").trim(),
        notes: String(values.get("notes") || "").trim(),
        accepted_terms: values.get("accepted_terms") === "on",
        company_fax: String(values.get("company_fax") || "").trim()
      };
      if (!payload.name || !payload.email || !payload.company || !payload.website || !payload.key_journey || !payload.accepted_terms) {
        setStatus(status, "Please complete all required fields and confirm the service terms.", "error");
        return;
      }
      button.disabled = true;
      button.textContent = "Preparing secure checkout…";
      setStatus(status, "Creating your order and opening Stripe Checkout…");
      try {
        var result = await invoke("create-checkout-session", payload);
        if (!result.checkout_url || !/^https:\/\/checkout\.stripe\.com\//.test(result.checkout_url)) {
          throw new Error("Stripe did not return a valid checkout address. Please contact Leveltrue.");
        }
        window.location.assign(result.checkout_url);
      } catch (error) {
        setStatus(status, error.message, "error");
        button.disabled = false;
        button.textContent = "Continue to secure payment";
      }
    });
  }

  var success = document.querySelector("[data-payment-success]");
  if (success) {
    var status = document.getElementById("paymentStatus");
    var params = new URLSearchParams(window.location.search);
    var sessionId = params.get("session_id");
    if (!sessionId) {
      setStatus(status, "No checkout session was supplied. If you completed payment, use the order reference in your confirmation email to track it.", "error");
    } else {
      setStatus(status, "Checking payment with Stripe…");
      invoke("verify-checkout-session", { session_id: sessionId }).then(function (result) {
        if (result.payment_status === "paid") {
          setStatus(status, "Payment confirmed. Your order reference is " + result.order_ref + ". We have your onboarding details and will review the agreed scope before testing begins.", "success");
          var ref = document.getElementById("successOrderRef");
          if (ref) ref.textContent = result.order_ref;
          var link = document.getElementById("successTrackLink");
          if (link) link.href = "track-order.html?ref=" + encodeURIComponent(result.order_ref);
        } else {
          setStatus(status, "Stripe has not confirmed payment yet. Please wait a moment and refresh this page, or use your order reference to check the status.", "error");
        }
      }).catch(function (error) {
        setStatus(status, error.message, "error");
      });
    }
  }

  var tracking = document.querySelector("[data-track-form]");
  if (tracking) {
    tracking.addEventListener("submit", async function (event) {
      event.preventDefault();
      var button = tracking.querySelector('button[type="submit"]');
      var status = document.getElementById("trackStatus");
      var resultPanel = document.getElementById("trackResult");
      var values = new FormData(tracking);
      var payload = {
        order_ref: String(values.get("order_ref") || "").trim(),
        email: String(values.get("email") || "").trim()
      };
      if (!payload.order_ref || !payload.email) {
        setStatus(status, "Enter your order reference and the email address used at booking.", "error");
        return;
      }
      button.disabled = true;
      button.textContent = "Checking…";
      setStatus(status, "Looking up your order…");
      if (resultPanel) resultPanel.hidden = true;
      try {
        var result = await invoke("lookup-order", payload);
        document.getElementById("trackOrderRef").textContent = result.order_ref;
        document.getElementById("trackPayment").textContent = result.payment_status_label;
        document.getElementById("trackProgress").textContent = result.delivery_status_label;
        document.getElementById("trackCreated").textContent = result.created_at_label;
        setStatus(status, "Order found.", "success");
        if (resultPanel) resultPanel.hidden = false;
      } catch (error) {
        setStatus(status, error.message, "error");
      } finally {
        button.disabled = false;
        button.textContent = "Find my order";
      }
    });
    var prefill = new URLSearchParams(window.location.search).get("ref");
    if (prefill) {
      var refField = tracking.elements["order_ref"];
      if (refField) refField.value = prefill;
    }
  }
})();
