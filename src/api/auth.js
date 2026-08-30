import {
  api,
  getRefreshToken,
  persistSessionFromResponse,
  setAccessToken,
  setRefreshToken,
  unwrap,
} from './client';

export const authApi = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    await persistSessionFromResponse(res);
    return unwrap(res);
  },
  register: (payload) => api.post('/auth/register', payload).then(unwrap),
  verifyRegistrationOtp: async (email, otp) => {
    const res = await api.post('/auth/verify-registration-otp', { email, otp });
    await persistSessionFromResponse(res);
    return unwrap(res);
  },
  resendRegistrationOtp: (email) =>
    api.post('/auth/resend-registration-otp', { email }).then(unwrap),
  google: async (id_token) => {
    const res = await api.post('/auth/google', { id_token });
    await persistSessionFromResponse(res);
    return unwrap(res);
  },
  logout: async () => {
    const refreshToken = await getRefreshToken();
    try {
      await api.post('/auth/logout', { refreshToken });
    } finally {
      await setAccessToken(null);
      await setRefreshToken(null);
    }
  },
  getUser: () => api.get('/auth/get-user').then(unwrap),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then(unwrap),
  verifyForgotPasswordOtp: (email, otp) =>
    api.post('/auth/verify-forgot-password-otp', { email, otp }).then(unwrap),
  resendForgotPasswordOtp: (email) =>
    api.post('/auth/resend-forgot-password-otp', { email }).then(unwrap),
  resetPassword: (token, new_password, confirm_password) =>
    api.post('/auth/reset-password', { token, new_password, confirm_password }).then(unwrap),
  changePassword: (payload) => api.post('/auth/change-password', payload).then(unwrap),
};
