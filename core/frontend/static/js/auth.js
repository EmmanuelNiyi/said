/*
  auth.js
  Login form submission and logout. Session state itself (who's logged
  in) is decided server-side by Django — this file just talks to those
  endpoints and handles the redirect/error UI on the auth pages.
*/

const Auth = (() => {
  function bindLoginForm() {
    const form = Utils.qs("#login-form");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const errorBox = Utils.qs("#login-error", form);
      const submitBtn = Utils.qs("button[type=submit]", form);

      errorBox?.classList.add("hidden");
      submitBtn?.setAttribute("disabled", "true");

      const formData = new FormData(form);
      const payload = {
        username: formData.get("username"),
        password: formData.get("password"),
      };

      try {
        await Api.post(AppConfig.ENDPOINTS.login, payload);
        const next = new URLSearchParams(window.location.search).get("next") || "/";
        window.location.href = next;
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = err.status === 401
            ? "Incorrect username or password."
            : "Something went wrong. Please try again.";
          errorBox.classList.remove("hidden");
        }
      } finally {
        submitBtn?.removeAttribute("disabled");
      }
    });
  }

  function bindLogoutButton() {
    Utils.qsa("[data-action=logout]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await Api.post(AppConfig.ENDPOINTS.logout);
        } finally {
          window.location.href = "/login";
        }
      });
    });
  }

  function init() {
    bindLoginForm();
    bindLogoutButton();
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", Auth.init);
