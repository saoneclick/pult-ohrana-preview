(function () {
  "use strict";

  /* ---------- Bitrix24 Sites: drop stray text left by stripped comments ---------- */
  document.querySelectorAll(".pult-site").forEach(function (root) {
    Array.prototype.slice.call(root.childNodes).forEach(function (node) {
      if (node.nodeType === 3 && node.textContent.trim() !== "") node.remove();
    });
  });

  /* ---------- Live clock ---------- */
  function updateClocks() {
    var now = new Date();
    var value = now.toLocaleTimeString("ru-RU", { hour12: false });
    document.querySelectorAll("[data-live-clock]").forEach(function (node) {
      node.textContent = value;
    });
  }

  updateClocks();
  window.setInterval(updateClocks, 1000);

  /* ---------- Header ---------- */
  var header = document.getElementById("header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealNodes = document.querySelectorAll(".reveal");
  if (revealNodes.length) {
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealNodes.forEach(function (node) {
        observer.observe(node);
      });
    } else {
      revealNodes.forEach(function (node) {
        node.classList.add("is-visible");
      });
    }
  }

  /* ---------- Mobile navigation ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var navItem = document.querySelector(".nav-item--has-menu");
  var navToggle = document.querySelector(".nav-toggle");

  function closeNav() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  function closeDropdown() {
    if (!navItem || !navToggle) return;
    navItem.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("nav-open", isOpen);
      if (!isOpen) closeDropdown();
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeNav();
    });
  }

  if (navItem && navToggle) {
    navToggle.addEventListener("click", function (event) {
      event.preventDefault();
      var isOpen = navItem.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", function (event) {
      if (!navItem.contains(event.target)) closeDropdown();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeDropdown();
    });
  }

  /* ---------- Phone mask ---------- */
  function phoneDigits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function formatPhone(value) {
    var d = phoneDigits(value);
    if (!d) return "";
    if (d.charAt(0) === "8") d = "7" + d.slice(1);
    if (d.charAt(0) !== "7") d = "7" + d;
    d = d.slice(0, 11);

    var out = "+7";
    if (d.length > 1) out += " (" + d.slice(1, 4);
    if (d.length >= 4) out += ") " + d.slice(4, 7);
    if (d.length >= 7) out += "-" + d.slice(7, 9);
    if (d.length >= 9) out += "-" + d.slice(9, 11);
    return out;
  }

  function attachPhoneMask(input) {
    input.addEventListener("focus", function () {
      if (!input.value) input.value = "+7 (";
    });

    input.addEventListener("blur", function () {
      if (phoneDigits(input.value).length <= 1) input.value = "";
    });

    input.addEventListener("input", function () {
      input.value = formatPhone(input.value);
    });

    input.addEventListener("paste", function () {
      window.setTimeout(function () {
        input.value = formatPhone(input.value);
      }, 0);
    });
  }

  function attachNameFilter(input) {
    input.addEventListener("input", function () {
      var cleaned = input.value
        .replace(/[0-9]/g, "")
        .replace(/[^A-Za-zА-Яа-яЁё\s'\-]/g, "");
      if (cleaned !== input.value) input.value = cleaned;
    });
  }

  /* ---------- UTM / page / form name ---------- */
  var params = new URLSearchParams(window.location.search);
  var utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

  function setHidden(form, name, value) {
    var field = form.querySelector('input[name="' + name + '"]');
    if (!field) {
      field = document.createElement("input");
      field.type = "hidden";
      field.name = name;
      form.appendChild(field);
    }
    field.value = value == null ? "" : String(value);
  }

  function fillMeta(form) {
    var page = window.location.pathname.split("/").pop() || "index.html";
    setHidden(form, "page", page);
    setHidden(form, "form_name", form.getAttribute("data-form-name") || "form");
    utmKeys.forEach(function (key) {
      setHidden(form, key, params.get(key) || "");
    });
  }

  /* ---------- Metrica (stub, included after cookie consent) ---------- */
  var METRIKA_ID = window.PULT_METRIKA_ID || ""; // номер счётчика задаётся в настройках сайта

  function metricaGoal(goal) {
    if (window.ym && METRIKA_ID) {
      window.ym(METRIKA_ID, "reachGoal", goal);
    }
  }

  function initMetrica() {
    if (!METRIKA_ID || window.__ymLoaded) return;
    window.__ymLoaded = true;
    // Счётчик подключает сам Битрикс24 (настройки сайта → Аналитика → Яндекс.Метрика).
  }

  /* ---------- Lead delivery ---------- */
  var LEAD_ENDPOINT = window.PULT_LEAD_ENDPOINT || "";

  function leadPayload(form) {
    var params = new URLSearchParams(window.location.search);
    var name = form.querySelector('[name="name"]');
    var phone = form.querySelector('[name="phone"]');
    var object = form.querySelector('[name="object"]');
    var comments = [];
    comments.push("Страница: " + window.location.href);
    var formName = form.getAttribute("data-form-name") || "form";
    comments.push("Форма: " + formName);
    if (object && object.value) comments.push("Объект: " + object.value);
    utmKeys.forEach(function (key) {
      var value = params.get(key);
      if (value) comments.push(key + ": " + value);
    });
    if (document.referrer) comments.push("Источник: " + document.referrer);

    return {
      TITLE: "Заявка с сайта" + (object && object.value ? " — " + object.value : ""),
      NAME: name ? name.value.trim() : "",
      PHONE: [{ VALUE: phone ? phone.value.trim() : "", VALUE_TYPE: "WORK" }],
      COMMENTS: comments.join("\n"),
      SOURCE_ID: "WEB"
    };
  }

  function sendLead(form) {
    if (!LEAD_ENDPOINT) return Promise.resolve(null);
    var url = LEAD_ENDPOINT.replace(/\/+$/, "") + "/crm.lead.add.json";
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: leadPayload(form), params: { REGISTER_SONET_EVENT: "Y" } })
    })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (!data || data.error) {
          throw new Error((data && data.error_description) || "Не удалось отправить заявку.");
        }
        return data;
      });
  }

  /* ---------- Hide mobile CTA while hero form is visible ---------- */
  var heroForm = document.querySelector(".hero-form");
  if (heroForm && "IntersectionObserver" in window) {
    var heroObserver = new IntersectionObserver(
      function (entries) {
        document.body.classList.toggle("hero-form-inview", entries[0].isIntersecting);
      },
      { threshold: 0 }
    );
    heroObserver.observe(heroForm);
  }

  /* ---------- Lead forms ---------- */
  function initLeadForm(form) {
    var wrap =
      form.closest(".lead-form") ||
      form.closest(".modal-card") ||
      form.closest(".hero-form") ||
      form.closest(".inline-lead") ||
      form.parentElement;
    var success = wrap ? wrap.querySelector(".form-success") : null;
    var error = form.querySelector(".form-error");

    fillMeta(form);

    form.querySelectorAll('input[name="phone"]').forEach(attachPhoneMask);
    form.querySelectorAll('input[name="name"]').forEach(attachNameFilter);

    function showError(message) {
      if (!error) return;
      error.textContent = message;
      error.classList.add("is-visible");
    }

    function clearError() {
      if (!error) return;
      error.classList.remove("is-visible");
    }

    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      field.addEventListener("input", clearError);
      field.addEventListener("change", clearError);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      fillMeta(form);

      var name = form.querySelector('[name="name"]');
      var phone = form.querySelector('[name="phone"]');
      var consent = form.querySelector('[name="consent"]');

      if (!name || name.value.trim().length < 2) {
        showError("Укажите имя — минимум 2 буквы.");
        if (name) name.focus();
        return;
      }

      if (/[0-9]/.test(name.value)) {
        showError("Имя не должно содержать цифры.");
        if (name) name.focus();
        return;
      }

      var digits = phone ? phoneDigits(phone.value) : "";
      if (digits.length !== 11) {
        showError("Введите номер полностью: +7 (999) 999-99-99.");
        if (phone) phone.focus();
        return;
      }

      if (!consent || !consent.checked) {
        showError("Подтвердите согласие на обработку данных.");
        if (consent) consent.focus();
        return;
      }

      clearError();

      var submit = form.querySelector('button[type="submit"]');
      var submitLabel = submit ? submit.textContent : "";
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Отправляем…";
      }

      sendLead(form)
        .then(function () {
          form.style.display = "none";
          if (success) {
            success.classList.add("is-visible");
            success.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
          metricaGoal("lead_form");
        })
        .catch(function (error) {
          showError(error.message || "Не удалось отправить заявку. Позвоните нам.");
        })
        .then(function () {
          if (submit) {
            submit.disabled = false;
            submit.textContent = submitLabel;
          }
        });
    });
  }

  document.querySelectorAll("form[data-lead-form]").forEach(initLeadForm);

  /* ---------- Cookie banner ---------- */
  var cookieBanner = document.getElementById("cookie-banner");
  var COOKIE_KEY = "pult-cookie-choice";

  function getCookieChoice() {
    try {
      return window.localStorage.getItem(COOKIE_KEY);
    } catch (error) {
      return null;
    }
  }

  function setCookieChoice(value) {
    try {
      window.localStorage.setItem(COOKIE_KEY, value);
    } catch (error) {
      /* localStorage may be unavailable */
    }
    if (cookieBanner) cookieBanner.hidden = true;
    document.body.classList.remove("cookie-open");
    if (value === "accepted") initMetrica();
  }

  if (cookieBanner) {
    var storedChoice = getCookieChoice();
    if (!storedChoice) {
      cookieBanner.hidden = false;
      document.body.classList.add("cookie-open");
    } else if (storedChoice === "accepted") {
      initMetrica();
    }

    var accept = cookieBanner.querySelector("[data-cookie-accept]");
    var necessary = cookieBanner.querySelector("[data-cookie-necessary]");
    if (accept) accept.addEventListener("click", function () { setCookieChoice("accepted"); });
    if (necessary) necessary.addEventListener("click", function () { setCookieChoice("necessary"); });
  }

  /* ---------- Metrica click goals ---------- */
  document.addEventListener("click", function (event) {
    var link = event.target.closest("a");
    if (link) {
      if (link.href.indexOf("tel:") === 0) metricaGoal("phone_click");
      if (link.href.indexOf("wa.me") > -1) metricaGoal("whatsapp_click");
    }
    if (event.target.closest("[data-open-lead]")) metricaGoal("cta_click");
  });

  /* ---------- Modal ---------- */
  var modal = document.getElementById("lead-modal");
  var lastFocused = null;

  function resetModalForm() {
    if (!modal) return;
    var form = modal.querySelector("form[data-lead-form]");
    var success = modal.querySelector(".form-success");
    var error = modal.querySelector(".form-error");
    if (form) {
      form.reset();
      form.style.display = "";
    }
    if (success) success.classList.remove("is-visible");
    if (error) {
      error.textContent = "";
      error.classList.remove("is-visible");
    }
  }

  function openModal(object) {
    if (!modal) return;
    lastFocused = document.activeElement;
    resetModalForm();

    var select = modal.querySelector('[name="object"]');
    if (object && select) {
      var exists = Array.prototype.some.call(select.options, function (option) {
        return option.value === object;
      });
      if (!exists) {
        var option = document.createElement("option");
        option.value = object;
        option.textContent = object;
        select.appendChild(option);
      }
      select.value = object;
    }

    modal.classList.add("is-open");
    document.body.classList.add("modal-open");

    window.setTimeout(function () {
      var first = modal.querySelector('input[name="name"]');
      if (first) first.focus();
    }, 60);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.querySelectorAll("[data-open-lead]").forEach(function (button) {
    button.addEventListener("click", function () {
      openModal(button.getAttribute("data-object") || "");
    });
  });

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach(function (button) {
      button.addEventListener("click", closeModal);
    });

    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  /* ---------- Tabs (business page) ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (root) {
    var tabs = root.querySelectorAll("[data-tab]");
    var panels = root.querySelectorAll("[data-panel]");

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (item) {
          var active = item === tab;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", String(active));
        });

        panels.forEach(function (panel) {
          panel.classList.toggle(
            "is-active",
            panel.getAttribute("data-panel") === tab.getAttribute("data-tab")
          );
        });
      });
    });
  });

  /* ---------- Apartment plan zones ---------- */
  var zones = document.querySelectorAll(".plan .zone");
  var zonePanel = document.querySelector(".zone-panel");

  if (zones.length && zonePanel) {
    var zoneNum = zonePanel.querySelector(".zone-panel__num");
    var zoneTitle = zonePanel.querySelector("h3");
    var zoneText = zonePanel.querySelector("p");

    var selectZone = function (zone) {
      zones.forEach(function (item) {
        item.classList.remove("is-active");
      });
      zone.classList.add("is-active");

      if (zoneNum) zoneNum.textContent = zone.getAttribute("data-num") || "";
      if (zoneTitle) zoneTitle.textContent = zone.getAttribute("data-title") || "";
      if (zoneText) zoneText.textContent = zone.getAttribute("data-text") || "";
    };

    zones.forEach(function (zone) {
      zone.addEventListener("click", function () {
        selectZone(zone);
      });

      zone.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectZone(zone);
        }
      });
    });
  }

  /* ---------- Close nav when clicking outside ---------- */
  document.addEventListener("click", function (event) {
    if (!nav || !burger) return;
    if (!nav.classList.contains("is-open")) return;
    if (nav.contains(event.target) || burger.contains(event.target)) return;
    closeNav();
  });
})();
