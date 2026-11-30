"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import useUrl from "@/hooks/use-url";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Check,
  CircleAlert,
  Copy,
  Download,
  Link2,
  Loader2,
  QrCode,
} from "lucide-react";
import {
  UrlCreateData,
  UrlCreateFormValues,
  UrlCreateSchema,
} from "@/types/url.type";
import ErrorInput from "../error-input";

const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";

const API = process.env.NEXT_PUBLIC_API_URL ?? "";
const API_HOST = API.replace(/^https?:\/\//, "").replace(/\/$/, "");

const inputClassName =
  "h-11 rounded-lg bg-field text-sm md:text-md shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/20";

// Generic messages produced by the API client (not by the backend).
// Backend errors are passed through unchanged.
const GENERIC_API_ERRORS = new Set([
  "Error occurred",
  "No response from server",
  "Unknown error",
  "Network Error",
]);

export function ShortenForm() {
  const t = useTranslations("index");
  const locale = useLocale();
  const { resolvedTheme } = useTheme();

  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<UrlCreateData | null>(null);
  const [copied, setCopied] = useState(false);

  const turnstile = useRef<TurnstileInstance>(null);

  const { useUrlCreate } = useUrl();
  const { mutateAsync: createUrl, isPending } = useUrlCreate();

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UrlCreateFormValues>({
    resolver: zodResolver(UrlCreateSchema),
    defaultValues: {
      url: "",
      alias: "",
      turnstileToken: "",
    },
  });

  const isBusy = isSubmitting || isPending;

  async function onSubmit(values: UrlCreateFormValues) {
    setServerError(null);

    try {
      const response = await createUrl({
        ...values,
        alias: values.alias?.trim() || undefined,
      });

      if (!response.data) {
        throw new Error(t("error_no_data"));
      }

      setResult(response.data);
      setCopied(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";

      setServerError(
        message && !GENERIC_API_ERRORS.has(message)
          ? message
          : t("error_create_failed")
      );
    } finally {
      turnstile.current?.reset();

      setValue("turnstileToken", "", {
        shouldValidate: false,
      });
    }
  }

  const shortUrl = result?.shorten_url ?? "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setServerError(t("error_copy_failed"));
    }
  }

  function again() {
    setResult(null);
    setServerError(null);
    setCopied(false);
    turnstile.current?.reset();
    reset();
  }

  async function downloadQR() {
    if (!result) return;

    try {
      const response = await fetch(result.qr_image);

      if (!response.ok) {
        throw new Error(t("error_download_qr"));
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const alias = getValues("alias")?.trim();
      const fileName = alias ? `bonlink-${alias}-qr.png` : "bonlink-qr.png";

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Give the browser a moment to start the download before revoking.
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      console.error("QR download error:", error);
      setServerError(t("error_download_qr"));
    }
  }

  return (
    <Card className="w-full gap-0 overflow-hidden rounded-xl border bg-card py-0 shadow-sm">
      {!result ? (
        <>
          {/* Form header */}
          <CardHeader className="space-y-2 border-b border-border/60 px-4 py-5 sm:px-6">
            <CardTitle className="text-lg font-semibold tracking-tight sm:text-xl">
              {t("form_title")}
            </CardTitle>

            <CardDescription className="leading-relaxed">
              {t("form_description")}
            </CardDescription>
          </CardHeader>

          {/* Form content */}
          <CardContent className="px-4 py-5 sm:px-6">
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5"
            >
              {/* URL input */}
              <div className="space-y-2">
                <Label htmlFor="url">{t("form_url_label")}</Label>

                <Input
                  id="url"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder={t("form_url_placeholder")}
                  aria-invalid={!!errors.url}
                  aria-describedby={errors.url ? "url-error" : undefined}
                  className={inputClassName}
                  {...register("url")}
                />

                <ErrorInput id="url-error" inputError={errors.url} />
              </div>

              {/* Alias input */}
              <div className="space-y-2">
                <Label htmlFor="alias">
                  {t("form_alias_label")}{" "}
                  <span className="font-normal text-muted-foreground">
                    {t("form_alias_optional")}
                  </span>
                </Label>

                <div
                  className={`flex overflow-hidden rounded-lg border bg-field transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 ${
                    errors.alias ? "border-destructive" : "border-input"
                  }`}
                >
                  <span className="flex max-w-[75%] shrink-0 items-center overflow-hidden border-r bg-muted px-3 text-xs text-ellipsis whitespace-nowrap text-muted-foreground">
                    {API_HOST}/
                  </span>

                  <Input
                    id="alias"
                    placeholder={t("form_alias_placeholder")}
                    autoComplete="off"
                    aria-invalid={!!errors.alias}
                    aria-describedby={
                      errors.alias ? "alias-error" : "alias-hint"
                    }
                    className="h-11 min-w-0 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 text-sm md:text-md"
                    {...register("alias")}
                  />
                </div>

                {errors.alias ? (
                  <ErrorInput id="alias-error" inputError={errors.alias} />
                ) : (
                  <p id="alias-hint" className="text-xs text-muted-foreground">
                    {t("form_alias_hint")}
                  </p>
                )}
              </div>

              {/* Turnstile */}
              <div className="space-y-2">
                <p
                  id="security-label"
                  className="text-sm leading-none font-medium"
                >
                  {t("form_security_label")}
                </p>

                <div
                  role="group"
                  aria-labelledby="security-label"
                  className="-mx-4 w-[calc(100%+2rem)] overflow-x-auto overflow-y-hidden [&_iframe]:mx-auto [&_iframe]:block sm:mx-0 sm:w-full"
                >
                  <Turnstile
                    ref={turnstile}
                    siteKey={SITE_KEY}
                    options={{
                      language: locale === "vi" ? "vi" : "en",
                      theme: resolvedTheme === "dark" ? "dark" : "light",
                      size: "flexible",
                    }}
                    onSuccess={(value) => {
                      setValue("turnstileToken", value, {
                        shouldValidate: true,
                      });
                    }}
                    onExpire={() => {
                      setValue("turnstileToken", "", {
                        shouldValidate: true,
                      });
                    }}
                    onError={() => {
                      setValue("turnstileToken", "", {
                        shouldValidate: true,
                      });
                    }}
                  />
                </div>

                <ErrorInput
                  id="turnstile-error"
                  inputError={errors.turnstileToken}
                />
              </div>

              {/* Server error */}
              {serverError && (
                <Alert variant="destructive">
                  <CircleAlert aria-hidden="true" />
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              {/* Submit button */}
              <Button
                type="submit"
                className="h-11 w-full text-sm font-medium"
                disabled={isBusy}
              >
                {isBusy ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    {t("form_submitting")}
                  </>
                ) : (
                  <>
                    {t("form_submit")}
                    <Link2 className="ml-2 size-4" />
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                {t("form_privacy_note")}
              </p>
            </form>
          </CardContent>
        </>
      ) : (
        <>
          {/* Result header */}
          <CardHeader className="space-y-2 border-b border-border/60 px-4 py-5 sm:px-6">
            <CardTitle className="text-lg font-semibold tracking-tight sm:text-xl">
              {t("result_title")}
            </CardTitle>

            <CardDescription>{t("result_description")}</CardDescription>
          </CardHeader>

          <CardContent
            className="space-y-5 px-4 py-5 sm:px-6"
            aria-live="polite"
          >
            {serverError && (
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            {/* Original URL */}
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                {t("result_original_label")}
              </p>

              <p className="text-sm break-all text-muted-foreground">
                {result.url}
              </p>
            </div>

            <Separator />

            {/* Short URL */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                {t("result_short_label")}
              </p>

              <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-2.5 sm:p-3">
                <a
                  href={shortUrl}
                  target="_blank"
                  rel="noreferrer"
                  title={shortUrl}
                  className="min-w-0 flex-1 truncate text-sm font-semibold text-primary hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {shortUrl.replace(/^https?:\/\//, "")}
                </a>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={copy}
                  className="h-9 min-w-9 shrink-0 px-0 sm:h-7 sm:min-w-0 sm:px-2.5"
                  aria-label={
                    copied ? t("result_copied") : t("result_copy_aria")
                  }
                >
                  {copied ? (
                    <Check className="size-3.5 sm:mr-1.5" />
                  ) : (
                    <Copy className="size-3.5 sm:mr-1.5" />
                  )}

                  <span className="hidden sm:inline">
                    {copied ? t("result_copied") : t("result_copy")}
                  </span>
                </Button>
              </div>
            </div>

            {/* QR code */}
            <div className="flex flex-col items-center gap-4 rounded-lg border p-4 text-center sm:flex-row sm:text-left">
              <Image
                src={result.qr_image}
                alt={t("result_qr_alt")}
                width={96}
                height={96}
                unoptimized
                className="size-24 shrink-0 rounded-md border bg-white p-1"
              />

              <div className="min-w-0 space-y-2">
                <div className="flex items-center justify-center gap-2 text-sm font-medium sm:justify-start">
                  <QrCode
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  {t("result_qr_title")}
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t("result_qr_description")}
                </p>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-10 w-full sm:h-8 sm:w-auto"
                  onClick={downloadQR}
                >
                  <Download className="size-3.5" />
                  {t("result_download_qr")}
                </Button>
              </div>
            </div>

            {/* Create another */}
            <Button
              type="button"
              variant="outline"
              className="h-11 w-full"
              onClick={again}
            >
              <ArrowLeft className="mr-2 size-4" />
              {t("result_again")}
            </Button>
          </CardContent>
        </>
      )}
    </Card>
  );
}
