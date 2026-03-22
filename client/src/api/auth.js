import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3001/api/auth",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add interceptor to attach CSRF token to requests
api.interceptors.request.use((config) => {
  const csrfToken = localStorage.getItem("csrfToken");
  if (csrfToken && config.method !== "get") {
    if (config.headers && config.headers.set) {
      config.headers.set("X-CSRF-Token", csrfToken);
    } else {
      config.headers["X-CSRF-Token"] = csrfToken;
    }
  }
  return config;
});

export const authApi = {
  login: async (email, password) => {
    const response = await api.post("/login", { email, password });
    if (response.data.csrfToken) {
      localStorage.setItem("csrfToken", response.data.csrfToken);
    }
    return response.data;
  },
  register: async (email, password) => {
    const response = await api.post("/register", { email, password });
    return response.data;
  },
  me: async () => {
    const response = await api.get("/me");
    return response.data;
  },
  logout: async () => {
    const csrfToken = localStorage.getItem("csrfToken");
    const response = await api.post(
      "/logout",
      {},
      {
        headers: {
          "x-csrf-token": csrfToken,
        },
      },
    );
    localStorage.removeItem("csrfToken");
    return response.data;
  },
  changePassword: async (currentPassword, newPassword) => {
    const csrfToken = localStorage.getItem('csrfToken');
    const response = await api.post('/change-password', { currentPassword, newPassword }, {
      headers: {
        'x-csrf-token': csrfToken
      }
    });
    return response.data;
  }
};
