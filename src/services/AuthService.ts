import { http } from "../lib/fetcher";
import type { AuthResponse, AuthUser, LoginPayload, RegisterPayload, ResendCode, VerificationCode } from "../models";

export const authService = {
    async login(payload: LoginPayload) {
        return await http<{ data: AuthResponse }>("auth/login", {
            method: "POST",
            auth: false,
            body: payload,
        }).then((res) => {
            const { data } = res;
            if (data.token) {
                localStorage.setItem("token", data.token);
            }
            return data;
        })
    },

    async loginGoogle(credential: string) {
        const res = await http<{ data: AuthResponse }>("auth/google", {
            method: "POST",
            auth: false,
            body: { credential },
        });
        return res.data;
    },

    updateProfil(payload: { nomor_hp: string }) {
        return http<{ success: boolean }>("auth/profil", {
            method: "PATCH",
            body: payload,
        });
    },

    updateAkun(payload: { nama: string }) {
        return http<{ success: boolean }>("auth/akun", {
            method: "PATCH",
            body: payload,
        });
    },

    changePassword(payload: { currentPassword: string; newPassword: string }) {
        return http<{ success: boolean }>("auth/password", {
            method: "PATCH",
            body: payload,
        });
    },

    async register(payload: RegisterPayload) {
        return await http<{ success: boolean }>("auth/register", {
            method: "POST",
            auth: false,
            body: payload,
        }).then((res) => {
            return { status: res.success };
        })
    },

    async verifyCode(payload: VerificationCode) {
        return await http<{ success: boolean }>("auth/verify", {
            method: "POST",
            auth: false,
            body: payload,
        }).then((res) => {
            return { status: res.success };
        })
    },

    async resendCode(payload: ResendCode) {
        return await http<{ success: boolean }>("auth/resend-code", {
            method: "POST",
            auth: false,
            body: payload,
        }).then((res) => {
            return { status: res.success };
        })
    },

    me(tokenOverride?: string) {
        return http<{data :AuthUser}>("auth/me", {
            auth: true,
            headers: tokenOverride ? { Authorization: `Bearer ${tokenOverride}` } : undefined,
        });
    },

    async logout() {
        try {
            await http<void>("auth/logout", {
                method: "POST",
                auth: true,
            });
        } catch {
            // ignore error
        } finally {
            localStorage.removeItem("token");
        }
    },
};
