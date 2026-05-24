"use client";

import { useSearchParams } from "next/navigation";

import { useCallback, useState, useTransition } from "react";

import { useAuthNavigation } from "@/components/auth/use-auth-navigation";

import {
  completePhoneRegistrationAction,
  loginWithEmailAction,
  registerWithEmailAction,
  resetPasswordByEmailAction,
  resetPasswordByMobileAction,
  sendForgotPasswordEmailAction,
  sendForgotPasswordOtpAction,
  sendLoginOtpAction,
  sendRegisterOtpAction,
  verifyForgotPasswordOtpAction,
  verifyLoginOtpAction,
  verifyRegisterOtpAction,
} from "@/app/actions/auth";

export function useAuthSubmit() {
  const { navigate } = useAuthNavigation();
  const searchParams = useSearchParams();
  const rawReturnUrl = searchParams.get("returnUrl");
  const returnUrl =
    rawReturnUrl &&
    rawReturnUrl.startsWith("/") &&
    !rawReturnUrl.startsWith("//") &&
    !rawReturnUrl.includes("undefined")
      ? rawReturnUrl
      : undefined;
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccess(null);
  }, []);

  const runRedirect = useCallback(
    (fn: () => Promise<{ ok: boolean; message?: string; code?: string; redirectTo?: string }>) => {
      setError(null);
      setSuccess(null);
      startTransition(async () => {
        const result = await fn();
        if (result?.ok && "redirectTo" in result && typeof result.redirectTo === "string") {
          navigate(result.redirectTo);
          return;
        }
        if (result?.ok) {
          if (result.message) setSuccess(result.message);
          return;
        }
        setError(result?.message ?? result?.code ?? "Something went wrong");
      });
    },
    [navigate]
  );

  const runStep = useCallback(
    (fn: () => Promise<{ ok: boolean; message?: string; code?: string }>): Promise<boolean> => {
      setError(null);
      setSuccess(null);
      return new Promise((resolve) => {
        startTransition(async () => {
          const result = await fn();
          if (result.ok) {
            if (result.message) setSuccess(result.message);
            resolve(true);
            return;
          }
          setError(result.message ?? result.code ?? "Something went wrong");
          resolve(false);
        });
      });
    },
    []
  );

  const submitEmailLogin = useCallback(
    (email: string, password: string) => {
      runRedirect(() => loginWithEmailAction(email, password, returnUrl));
    },
    [runRedirect, returnUrl]
  );

  const submitSendLoginOtp = useCallback(
    async (phone: string): Promise<boolean> => {
      return runStep(() => sendLoginOtpAction(phone));
    },
    [runStep]
  );

  const submitVerifyLoginOtp = useCallback(
    (otp: string) => {
      runRedirect(() => verifyLoginOtpAction(otp, returnUrl));
    },
    [runRedirect, returnUrl]
  );

  const submitEmailRegister = useCallback(
    (params: { fullName: string; email: string; phone: string; password: string }) => {
      startTransition(async () => {
        setError(null);
        setSuccess(null);
        const result = await registerWithEmailAction(params);
        if (result.ok) {
          setSuccess(result.message ?? "Account created. You can sign in now.");
          return;
        }
        setError(result.message ?? result.code ?? "Registration failed");
      });
    },
    []
  );

  const submitSendRegisterOtp = useCallback(
    async (params: { phone: string; email: string }): Promise<boolean> => {
      return runStep(() => sendRegisterOtpAction(params));
    },
    [runStep]
  );

  const submitVerifyRegisterOtp = useCallback(
    async (otp: string): Promise<boolean> => {
      return runStep(() => verifyRegisterOtpAction(otp));
    },
    [runStep]
  );

  const submitCompletePhoneRegister = useCallback(
    (params: { fullName: string; email: string; password: string }) => {
      startTransition(async () => {
        setError(null);
        setSuccess(null);
        const result = await completePhoneRegistrationAction(params);
        if (result.ok) {
          setSuccess(result.message ?? "Account created. You can sign in now.");
          return;
        }
        setError(result.message ?? result.code ?? "Registration failed");
      });
    },
    []
  );

  const submitForgotEmail = useCallback(
    async (email: string): Promise<boolean> => {
      return runStep(() => sendForgotPasswordEmailAction(email));
    },
    [runStep]
  );

  const submitForgotEmailReset = useCallback(
    async (params: { otp: string; password: string; confirmPassword: string }): Promise<boolean> => {
      return runStep(() => resetPasswordByEmailAction(params));
    },
    [runStep]
  );

  const submitSendForgotOtp = useCallback(
    async (phone: string): Promise<boolean> => {
      return runStep(() => sendForgotPasswordOtpAction(phone));
    },
    [runStep]
  );

  const submitVerifyForgotOtp = useCallback(
    async (otp: string): Promise<boolean> => {
      return runStep(() => verifyForgotPasswordOtpAction(otp));
    },
    [runStep]
  );

  const submitForgotMobileReset = useCallback(
    async (params: { password: string; confirmPassword: string }): Promise<boolean> => {
      return runStep(() => resetPasswordByMobileAction(params));
    },
    [runStep]
  );

  return {
    error,
    success,
    pending,
    clearMessages,
    submitEmailLogin,
    submitSendLoginOtp,
    submitVerifyLoginOtp,
    submitEmailRegister,
    submitSendRegisterOtp,
    submitVerifyRegisterOtp,
    submitCompletePhoneRegister,
    submitForgotEmail,
    submitForgotEmailReset,
    submitSendForgotOtp,
    submitVerifyForgotOtp,
    submitForgotMobileReset,
  };
}
