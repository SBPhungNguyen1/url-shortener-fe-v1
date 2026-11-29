"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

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
  Copy,
  ExternalLink,
  Link2,
  QrCode,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";

const schema = z.object({
  url: z.string().trim().url("Link chưa đúng định dạng. Hãy kiểm tra lại URL."),
  alias: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9_-]{3,30}$/,
      "Tên riêng gồm 3–30 ký tự: chữ, số, - hoặc _."
    )
    .or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

type Result = {
  code: string;
  original: string;
};

const inputClassName =
  "h-11 rounded-lg bg-background shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/20";

export function ShortenForm() {
  const [token, setToken] = useState<string | null>(null);
  const [humanError, setHumanError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  const turnstile = useRef<TurnstileInstance>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      url: "",
      alias: "",
    },
  });

  async function onSubmit(values: FormValues) {
    setServerError(null);

    if (!token) {
      setHumanError(true);
      return;
    }

    try {
      const res = await fetch(`${API}/api/urls`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-turnstile-token": token,
        },
        body: JSON.stringify({
          url: values.url,
          alias: values.alias || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          res.status === 409
            ? "Tên riêng này đã có người dùng. Hãy thử tên khác."
            : data.message ?? "Có lỗi xảy ra, vui lòng thử lại."
        );
      }

      const code = data.code ?? data.alias;

      if (!code) {
        throw new Error("Máy chủ không trả về mã URL hợp lệ.");
      }

      setResult({
        code,
        original: values.url,
      });

      setCopied(false);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Không kết nối được máy chủ."
      );
    } finally {
      // Turnstile token chỉ được sử dụng một lần.
      turnstile.current?.reset();
      setToken(null);
    }
  }

  const shortUrl = result ? `${API}/${result.code}` : "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setServerError("Không thể sao chép đường dẫn.");
    }
  }

  function again() {
    setResult(null);
    setServerError(null);
    setHumanError(false);
    setToken(null);
    setCopied(false);
    reset();
  }

  return (
    <Card className="overflow-hidden rounded-xl border shadow-sm bg-white w-2xl">
      {!result ? (
        <>
          {/* Form header */}
          <CardHeader className="space-y-2 pb-5">
            <CardTitle className="text-xl font-semibold tracking-tight">
              Rút gọn đường dẫn
            </CardTitle>

            <CardDescription className="leading-relaxed">
              Tạo đường dẫn ngắn gọn, dễ nhớ và thuận tiện để chia sẻ.
            </CardDescription>
          </CardHeader>

          {/* Form content */}
          <CardContent>
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-5"
            >
              {/* URL input */}
              <div className="space-y-2">
                <Label htmlFor="url">Đường dẫn gốc</Label>

                <Input
                  id="url"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://example.com/your-long-url"
                  aria-invalid={!!errors.url}
                  aria-describedby={errors.url ? "url-error" : undefined}
                  className={inputClassName}
                  {...register("url")}
                />

                {errors.url && (
                  <p id="url-error" className="text-sm text-destructive">
                    {errors.url.message}
                  </p>
                )}
              </div>

              {/* Alias input */}
              <div className="space-y-2">
                <Label htmlFor="alias">
                  Tên riêng{" "}
                  <span className="font-normal text-muted-foreground">
                    (không bắt buộc)
                  </span>
                </Label>

                <div
                  className={`flex overflow-hidden rounded-md border bg-background transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 ${
                    errors.alias ? "border-destructive" : "border-input"
                  }`}
                >
                  <span className="flex shrink-0 items-center border-r bg-muted px-3 text-xs text-muted-foreground">
                    {API.replace(/^https?:\/\//, "")}/
                  </span>

                  <Input
                    id="alias"
                    placeholder="my-custom-link"
                    autoComplete="off"
                    aria-invalid={!!errors.alias}
                    className="h-11 min-w-0 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0"
                    {...register("alias")}
                  />
                </div>

                {errors.alias ? (
                  <p className="text-sm text-destructive">
                    {errors.alias.message}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    3–30 ký tự gồm chữ, số, - hoặc _.
                  </p>
                )}
              </div>

              {/* Turnstile */}
              <div className="space-y-2">
                <Label>Xác minh bảo mật</Label>

                <Turnstile
                  ref={turnstile}
                  siteKey={SITE_KEY}
                  options={{
                    language: "vi",
                    theme: "light",
                  }}
                  onSuccess={(value) => {
                    setToken(value);
                    setHumanError(false);
                  }}
                  onExpire={() => setToken(null)}
                />

                {humanError && (
                  <p className="text-sm text-destructive">
                    Vui lòng hoàn thành xác minh trước khi tiếp tục.
                  </p>
                )}
              </div>

              {/* Server error */}
              {serverError && (
                <Alert variant="destructive">
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              {/* Submit button */}
              <Button
                type="submit"
                className="h-11 w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  "Đang xử lý..."
                ) : (
                  <>
                    Rút gọn URL
                    <Link2 className="ml-2 size-4" />
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Đường dẫn của bạn sẽ được xử lý an toàn.
              </p>
            </form>
          </CardContent>
        </>
      ) : (
        <>
          {/* Result header */}
          <CardHeader className="space-y-2 pb-5">
            <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Check className="size-5" />
            </div>

            <CardTitle className="text-xl font-semibold tracking-tight">
              Đường dẫn đã được tạo
            </CardTitle>

            <CardDescription>
              URL ngắn của bạn đã sẵn sàng để sử dụng.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5" aria-live="polite">
            {/* Original URL */}
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Đường dẫn gốc
              </p>

              <p className="truncate text-sm text-muted-foreground">
                {result.original}
              </p>
            </div>

            <Separator />

            {/* Short URL */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Đường dẫn rút gọn
              </p>

              <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3">
                <a
                  href={shortUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 flex-1 truncate text-sm font-semibold text-primary hover:underline"
                >
                  {shortUrl.replace(/^https?:\/\//, "")}
                </a>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={copy}
                  className="shrink-0"
                >
                  {copied ? (
                    <Check className="mr-1.5 size-3.5" />
                  ) : (
                    <Copy className="mr-1.5 size-3.5" />
                  )}

                  {copied ? "Đã chép" : "Sao chép"}
                </Button>
              </div>
            </div>

            {/* QR code */}
            <div className="flex items-center gap-4 rounded-lg border p-4">
              <img
                src={`${API}/api/urls/${result.code}/qr`}
                alt="Mã QR của link rút gọn"
                className="size-24 shrink-0 rounded-md border bg-white p-1"
              />

              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <QrCode className="size-4 text-muted-foreground" />
                  Mã QR
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Quét mã QR để truy cập đường dẫn hoặc tải về để chia sẻ.
                </p>

                <a
                  href={`${API}/api/urls/${result.code}/qr`}
                  download={`qr-${result.code}.png`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  Tải mã QR
                  <ExternalLink className="size-3" />
                </a>
              </div>
            </div>

            {/* Create another */}
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={again}
            >
              <ArrowLeft className="mr-2 size-4" />
              Rút gọn đường dẫn khác
            </Button>
          </CardContent>
        </>
      )}
    </Card>
  );
}
