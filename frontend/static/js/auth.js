/*
  auth.js
  Login form submission and logout. Session state itself (who's logged
  in) is decided server-side by Django — this file just talks to those
  endpoints and handles the redirect/error UI on the auth pages.
*/

const Auth = (() => {
  function isAuthenticated() {
    return Boolean(AppStorage.get(AppConfig.STORAGE_KEYS.ACCESS_TOKEN));
  }

  // Clears any field-level errors from a previous submit attempt.
  function clearFieldErrors(form) {
    Utils.qsa(".field.has-error", form).forEach((field) => {
      field.classList.remove("has-error");
      const errorEl = Utils.qs(".field-error", field);
      if (errorEl) errorEl.textContent = "";
    });
  }

  // Maps a DRF validation error body ({ field: ["msg", ...], ... }) onto the
  // matching [data-field] wrappers. Anything that doesn't match a known field
  // (non_field_errors, detail, etc.) is joined into the fallback banner.
  function applyFieldErrors(form, errorData, fallbackBox) {
    const fallbackMessages = [];

    Object.entries(errorData || {}).forEach(([key, messages]) => {
      const text = Array.isArray(messages) ? messages.join(" ") : String(messages);
      const field = Utils.qs(`[data-field="${key}"]`, form);

      if (field) {
        field.classList.add("has-error");
        const errorEl = Utils.qs(".field-error", field);
        if (errorEl) errorEl.textContent = text;
      } else {
        fallbackMessages.push(text);
      }
    });

    if (fallbackBox) {
      if (fallbackMessages.length) {
        fallbackBox.textContent = fallbackMessages.join(" ");
        fallbackBox.hidden = false;
      } else {
        fallbackBox.hidden = true;
      }
    }
  }

  function bindLoginForm() {
    const form = Utils.qs("#login-form");
    if (!form) return;

    const successBox = Utils.qs("#login-success");
    if (successBox && new URLSearchParams(window.location.search).get("registered")) {
      successBox.hidden = false;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const errorBox = Utils.qs("#login-error", form);
      const submitBtn = Utils.qs("button[type=submit]", form);

      if (errorBox) errorBox.hidden = true;
      submitBtn?.setAttribute("disabled", "true");

      const formData = new FormData(form);
      const payload = {
        username: formData.get("username"),
        password: formData.get("password"),
      };

      try {
        const data = await Api.post(AppConfig.ENDPOINTS.LOGIN, payload);

        AppStorage.set(AppConfig.STORAGE_KEYS.ACCESS_TOKEN, data.access);
        AppStorage.set(AppConfig.STORAGE_KEYS.REFRESH_TOKEN, data.refresh);
        AppStorage.set(AppConfig.STORAGE_KEYS.CURRENT_USER, data.user);

        const next = new URLSearchParams(window.location.search).get("next") || "/";
        window.location.href = next;
      } catch (err) {
        if (errorBox) {
          // LoginAPIView has no authentication_classes, so DRF remaps
          // AuthenticationFailed from 401 to 403 (no WWW-Authenticate
          // header to attach) — treat both as bad credentials.
          errorBox.textContent = err.status === 401 || err.status === 403
            ? "Incorrect username or password."
            : "Something went wrong. Please try again.";
          errorBox.hidden = false;
        }
      } finally {
        submitBtn?.removeAttribute("disabled");
      }
    });
  }

  function bindRegisterForm() {
    const form = Utils.qs("#register-form");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const errorBox = Utils.qs("#register-error", form);
      const submitBtn = Utils.qs("button[type=submit]", form);

      clearFieldErrors(form);
      if (errorBox) errorBox.hidden = true;
      submitBtn?.setAttribute("disabled", "true");

      const formData = new FormData(form);
      const payload = Object.fromEntries(
        Array.from(formData.entries()).filter(([, value]) => value !== "")
      );

      try {
        await Api.post(AppConfig.ENDPOINTS.USERS, payload);
        window.location.href = "/login/?registered=1";
      } catch (err) {
        if (err.status === 400 && err.data) {
          applyFieldErrors(form, err.data, errorBox);
        } else if (errorBox) {
          errorBox.textContent = "Something went wrong. Please try again.";
          errorBox.hidden = false;
        }
      } finally {
        submitBtn?.removeAttribute("disabled");
      }
    });
  }

  function bindLogoutButton() {
    Utils.qsa("[data-action=logout]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const refresh = AppStorage.get(AppConfig.STORAGE_KEYS.REFRESH_TOKEN);

        try {
          if (refresh) {
            await Api.post(AppConfig.ENDPOINTS.LOGOUT, { refresh });
          }
        } finally {
          AppStorage.remove(AppConfig.STORAGE_KEYS.ACCESS_TOKEN);
          AppStorage.remove(AppConfig.STORAGE_KEYS.REFRESH_TOKEN);
          AppStorage.remove(AppConfig.STORAGE_KEYS.CURRENT_USER);
          window.location.href = "/login/";
        }
      });
    });
  }

  function init() {
    bindLoginForm();
    bindRegisterForm();
    bindLogoutButton();
  }

  return { init, isAuthenticated };
})();

document.addEventListener("DOMContentLoaded", Auth.init);
