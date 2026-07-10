/*
|--------------------------------------------------------------------------
| Application Configuration
|--------------------------------------------------------------------------
| Single source of truth for API endpoints and application constants.
| No file outside this one should hardcode API URLs.
|--------------------------------------------------------------------------
*/

const AppConfig = {

    // Base API URL — routes are mounted at the site root (see config/urls.py),
    // not under a versioned prefix.
    API_BASE: "",

    // API Endpoints
    ENDPOINTS: {

        // Authentication
        LOGIN: "/auth/login/",
        LOGOUT: "/auth/logout/",
        CURRENT_USER: "/auth/me/",

        // Users
        USERS: "/users/",

        // Roles
        ROLES: "/roles/",

        // Samples
        SAMPLES: "/samples/",

        // Sample Types
        SAMPLE_TYPES: "/sample-types/",

        // Locations
        LOCATIONS: "/locations/",

        // Process Types
        PROCESS_TYPES: "/process-types/",

        // Processes
        PROCESSES: "/processes/",

        // Sample Movement
        SAMPLE_MOVEMENTS: "/sample-movements/",

        // Process Chains & Steps
        PROCESS_CHAINS: "/process-chains/",
        PROCESS_CHAIN_STEPS: "/process-chain-steps/",

        // Sample progress / schedule
        SAMPLE_BEHIND_SCHEDULE: "/samples/behind-schedule/",

        // Attachments
        ATTACHMENTS: "/attachments/",

        // Audit Logs
        AUDIT_LOGS: "/audit-logs/",
    },

    STORAGE_KEYS: {
        ACCESS_TOKEN: "access_token",
        REFRESH_TOKEN: "refresh_token",
        CURRENT_USER: "current_user",
    },

    DEFAULT_PAGE_SIZE: 25,

    REQUEST_TIMEOUT: 30000,
};

Object.freeze(AppConfig);