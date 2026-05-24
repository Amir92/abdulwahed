"use client";

import { useCallback, useId, useRef } from "react";

import { PHONE_OTP_LENGTH } from "@/lib/auth/otp";

type OtpInputProps = {
  value: string[];
  onChange: (digits: string[]) => void;
  length?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  idPrefix?: string;
};

export function OtpInput({
  value,
  onChange,
  length = PHONE_OTP_LENGTH,
  disabled,
  autoFocus,
  idPrefix = "otp",
}: OtpInputProps) {
  const reactId = useId();
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const focusIndex = useCallback((index: number) => {
    const el = inputRefs.current[Math.max(0, Math.min(index, length - 1))];
    el?.focus();
    el?.select();
  }, [length]);

  const applyDigits = useCallback(
    (digits: string[], focusAt?: number) => {
      onChange(digits);
      if (focusAt != null) focusIndex(focusAt);
    },
    [onChange, focusIndex]
  );

  const handlePaste = useCallback(
    (raw: string, startIndex = 0) => {
      const pasted = raw.replace(/\D/g, "");
      if (!pasted) return;
      const next = [...value];
      for (let i = 0; i < pasted.length && startIndex + i < length; i += 1) {
        next[startIndex + i] = pasted[i] ?? "";
      }
      const nextFocus = Math.min(startIndex + pasted.length, length - 1);
      applyDigits(next, nextFocus);
    },
    [value, length, applyDigits]
  );

  const handleChange = (char: string, index: number) => {
    if (disabled) return;
    const digitsOnly = char.replace(/\D/g, "");
    if (!digitsOnly) {
      const next = [...value];
      next[index] = "";
      applyDigits(next);
      return;
    }
    if (digitsOnly.length > 1) {
      handlePaste(digitsOnly, index);
      return;
    }
    const next = [...value];
    next[index] = digitsOnly.slice(-1);
    applyDigits(next, index < length - 1 ? index + 1 : index);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      if (value[index]) {
        const next = [...value];
        next[index] = "";
        applyDigits(next, index);
      } else if (index > 0) {
        const next = [...value];
        next[index - 1] = "";
        applyDigits(next, index - 1);
      }
      e.preventDefault();
    }
    if (e.key === "ArrowLeft" && index > 0) focusIndex(index - 1);
    if (e.key === "ArrowRight" && index < length - 1) focusIndex(index + 1);
  };

  return (
    <div
      className="flex justify-center gap-1.5 sm:gap-2"
      onPaste={(e) => {
        e.preventDefault();
        handlePaste(e.clipboardData.getData("text"), 0);
      }}
    >
      {value.map((digit, index) => (
        <input
          key={`${reactId}-${index}`}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          id={`${idPrefix}-${index}`}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={length}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          onChange={(e) => handleChange(e.target.value, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={(e) => {
            e.preventDefault();
            handlePaste(e.clipboardData.getData("text"), index);
          }}
          onFocus={(e) => e.target.select()}
          aria-label={`Digit ${index + 1} of ${length}`}
          className={`h-11 w-9 sm:h-12 sm:w-11 rounded-xl border-2 bg-secondary text-center text-base sm:text-lg font-bold outline-none transition-all ${
            digit ? "border-primary text-foreground" : "border-border text-muted-foreground"
          } focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50`}
        />
      ))}
    </div>
  );
}
