"use client";

import { LogOut, Loader2 } from "lucide-react";
import { useTransition } from "react";

import { logoutAction } from "@/app/actions/auth";
import { useAuthNavigation } from "@/components/auth/use-auth-navigation";

type SignOutButtonProps = {
  className?: string;
  label?: string;
  showIcon?: boolean;
};

export function SignOutButton({
  className,
  label = "Sign Out",
  showIcon = true,
}: SignOutButtonProps) {
  const { navigate } = useAuthNavigation();
  const [pending, startTransition] = useTransition();

  const handleSignOut = () => {
    startTransition(async () => {
      const result = await logoutAction();
      if (result.ok && result.redirectTo) {
        navigate(result.redirectTo);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={pending}
      className={className}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
      ) : showIcon ? (
        <LogOut className="h-4 w-4 shrink-0" />
      ) : null}
      <span>{pending ? "Signing out…" : label}</span>
    </button>
  );
}
