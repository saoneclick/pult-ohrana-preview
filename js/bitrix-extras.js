/* Дополнения к нативной CRM-форме Битрикс24 на сайте «Пультовая охрана».
 * Подключается через настройки сайта Сайтов24 («Виджет на сайт» → URL скрипта),
 * потому что HTML-блоки Сайтов24 не пропускают собственный <script>.
 *
 * Что делает:
 *  - маска телефона: не больше 11 цифр, формат +7 (999) 999-99-99;
 *  - в поле «Имя» нельзя ввести цифры;
 *  - проверка e-mail и полноты телефона перед отправкой формы.
 */
(function () {
  "use strict";

  var PHONE_FORMAT = "+7 (999) 999-99-99";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function formatPhone(digits) {
    var d = String(digits || "").replace(/\D/g, "");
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

  function setValue(el, value) {
    var proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    var setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, value);
  }

  function showError(field, message) {
    var holder = field.closest(".b24-form-control-container") || field.parentElement;
    if (!holder) return;
    var old = holder.querySelector(".pult-field-error");
    if (!old) {
      old = document.createElement("div");
      old.className = "pult-field-error";
      old.style.cssText = "margin:6px 0 0;padding:6px 10px;background:#ff4a4a;color:#fff;font-size:12px;line-height:1.35;border-radius:2px;";
      holder.appendChild(old);
    }
    old.textContent = message;
  }

  function clearError(field) {
    var holder = field.closest(".b24-form-control-container") || field.parentElement;
    if (!holder) return;
    var old = holder.querySelector(".pult-field-error");
    if (old) old.remove();
  }

  /* ---------- Phone mask: max 11 digits ---------- */
  document.addEventListener(
    "input",
    function (event) {
      var el = event.target;
      if (!el || el.tagName !== "INPUT" || el.name !== "phone") return;
      if (el.dataset.pultMaskBusy === "1") return;
      var digits = el.value.replace(/\D/g, "");
      if (digits.length > 11 || /[^\d\s()+\\-]/.test(el.value)) {
        var formatted = formatPhone(digits);
        el.dataset.pultMaskBusy = "1";
        setValue(el, formatted);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dataset.pultMaskBusy = "0";
      }
      clearError(el);
    },
    true
  );

  /* ---------- Name: no digits ---------- */
  document.addEventListener(
    "input",
    function (event) {
      var el = event.target;
      if (!el || el.tagName !== "INPUT" || el.name !== "name") return;
      if (el.dataset.pultNameBusy === "1") return;
      if (/\d/.test(el.value)) {
        el.dataset.pultNameBusy = "1";
        setValue(el, el.value.replace(/\d+/g, ""));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dataset.pultNameBusy = "0";
      }
      clearError(el);
    },
    true
  );

  /* ---------- Validation before submit ---------- */
  document.addEventListener(
    "click",
    function (event) {
      var btn = event.target && event.target.closest ? event.target.closest(".b24-form-btn") : null;
      if (!btn) return;
      var root = btn.closest(".b24-form") || btn.closest(".block-wrapper") || document;
      var ok = true;

      var phone = root.querySelector('input[name="phone"]');
      if (phone) {
        var digits = phone.value.replace(/\D/g, "");
        if (digits.length !== 11) {
          showError(phone, "Введите номер полностью: " + PHONE_FORMAT);
          ok = false;
        } else {
          clearError(phone);
        }
      }

      var email = root.querySelector('input[name="email"]');
      if (email) {
        var value = email.value.trim();
        if (value && !EMAIL_RE.test(value)) {
          showError(email, "Проверьте e-mail: нужен адрес вида name@example.ru");
          ok = false;
        } else {
          clearError(email);
        }
      }

      if (!ok) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );
})();
