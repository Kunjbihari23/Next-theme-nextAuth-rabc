const API = {
  auth: {
    login: "/api/v1/auth/login",
    logout: "/api/auth/logout/",
    changePassword: "/api/v1/auth/change-password",
    resetPassword: "/api/v1/auth/reset-password/:token",
    forgotPassword: "/api/v1/auth/forgot-password",
    refreshToken: "/api/auth/token/refresh/",
  },
};

Object.freeze(API);
export default API;
