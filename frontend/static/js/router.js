/*
|--------------------------------------------------------------------------
| router.js
|--------------------------------------------------------------------------
| Simple navigation helpers and route guards.
|--------------------------------------------------------------------------
*/

const Router = (() => {

  function go(url) {
    window.location.href = url;
  }

  function replace(url) {
    window.location.replace(url);
  }

  function requireAuth() {
    if (!Auth.isAuthenticated()) {
      replace("/login/");
    }
  }

  function redirectIfAuthenticated() {
    if (Auth.isAuthenticated()) {
      replace("/");
    }
  }

  return {
    go,
    replace,
    requireAuth,
    redirectIfAuthenticated,
  };

})();