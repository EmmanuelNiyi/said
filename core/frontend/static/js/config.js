/*
  config.js
  Single source of truth for API paths and app-wide constants.
  Change environment-specific values here, nowhere else.
*/

const AppConfig = {
  // Django serves these views under this prefix — adjust to match urls.py
  API_BASE: "/api/v1",

  ENDPOINTS: {
    users: "/users",
    samples: "/samples",
    locations: "/locations",
    login: "/auth/login",
    logout: "/auth/logout",
    currentUser: "/auth/me",
  },

  // Pagination default, referenced by pagination.html's data-page-size
  DEFAULT_PAGE_SIZE: 25,
};
