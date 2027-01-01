"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

import { Field } from "@/components/forms/field";
import { TextInput } from "@/components/forms/text-input";
import { Button } from "@/components/ui/button";
import { translateIssue } from "@/lib/i18n/translate-issue";
import { mobileSchema, otpCodeSchema, requestOtpSchema } from "@/schemas/auth.schema";
import { z as zod } from "zod";

import { requestOtpAction, verifyOtpAction } from "../actions";

const mobileForm = requestOtpSchema;
const otpForm = zod.object({ code: otpCodeSchema });
type MobileValues = z.input<typeof mobileForm>;
type OtpValues = z.input<typeof otpForm>;

const clock = new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2, useGrouping: false });
const formatClock = (seconds: number) =>
  `${clock.format(Math.floor(seconds / 60))}:${clock.format(seconds % 60)}`;
const maskMobile = (mobile: string) => `${mobile.slice(0, 4)} *** ${mobile.slice(-4)}`;

export function LoginForm({ next }: { next: string | undefined }) {
  const t = useTranslations("auth");
  const tv = useTranslations("validation");
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [formError, setFormError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  const mobileHook = useForm<MobileValues>({ resolver: zodResolver(mobileForm) });
  const otpHook = useForm<OtpValues>({ resolver: zodResolver(otpForm) });

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const issue = (message: string | undefined) =>
    message ? translateIssue(message, (key, values) => tv(key, values)) : undefined;

  const sendCode = (values: { mobile: string }) => {
    setFormError(undefined);
    startTransition(async () => {
      const result = await requestOtpAction(values);
      if (!result.ok) {
        const field = result.error.fieldErrors?.mobile?.[0];
        if (field) mobileHook.setError("mobile", { message: field });
        else setFormError(result.error.message);
        return;
      }
      setMobile(mobileSchema.parse(values.mobile));
      setSecondsLeft(result.data.resendAfterSeconds);
      setStep("otp");
    });
  };

  const verify = ({ code }: OtpValues) => {
    setFormError(undefined);
    startTransition(async () => {
      const result = await verifyOtpAction({ mobile, code, ...(next ? { next } : {}) });
      // On success the action redirects; reaching here means an error.
      if (result && !result.ok) setFormError(result.error.message);
    });
  };

  if (step === "mobile") {
    return (
      <form onSubmit={mobileHook.handleSubmit(sendCode)} noValidate className="space-y-5">
        <p className="text-sm font-semibold text-slate">{t("step", { current: 1, total: 2 })}</p>
        <h2 className="text-2xl font-black">{t("mobile.title")}</h2>
        <p className="text-slate">{t("mobile.hint")}</p>
        <Field label={t("mobile.label")} error={issue(mobileHook.formState.errors.mobile?.message)}>
          {(control) => (
            <TextInput
              {...control}
              {...mobileHook.register("mobile")}
              ltr
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder={t("mobile.placeholder")}
              autoFocus
            />
          )}
        </Field>
        {formError ? (
          <p role="alert" className="font-semibold text-danger">
            {formError}
          </p>
        ) : null}
        <Button type="submit" disabled={pending} aria-busy={pending} className="w-full">
          {t("mobile.submit")}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={otpHook.handleSubmit(verify)} noValidate className="space-y-5">
      <p className="text-sm font-semibold text-slate">{t("step", { current: 2, total: 2 })}</p>
      <h2 className="text-2xl font-black">{t("otp.title")}</h2>
      <p className="text-slate">
        {t("otp.sent", { mobile: maskMobile(mobile) })}{" "}
        <button
          type="button"
          className="font-semibold text-navy underline underline-offset-4"
          onClick={() => {
            setStep("mobile");
            setFormError(undefined);
          }}
        >
          {t("otp.edit")}
        </button>
      </p>
      <Field label={t("otp.label")} error={issue(otpHook.formState.errors.code?.message)}>
        {(control) => (
          <TextInput
            {...control}
            {...otpHook.register("code")}
            ltr
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={12}
            className="text-center text-2xl tracking-[0.4em]"
            autoFocus
          />
        )}
      </Field>
      {formError ? (
        <p role="alert" className="font-semibold text-danger">
          {formError}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} aria-busy={pending} className="w-full">
        {t("otp.submit")}
      </Button>
      {secondsLeft > 0 ? (
        <p className="text-center text-slate" aria-live="polite">
          {t("otp.resendIn", { time: formatClock(secondsLeft) })}
        </p>
      ) : (
        <button
          type="button"
          disabled={pending}
          className="block min-h-11 w-full font-semibold text-navy underline underline-offset-4"
          onClick={() => sendCode({ mobile })}
        >
          {t("otp.resend")}
        </button>
      )}
    </form>
  );
}
