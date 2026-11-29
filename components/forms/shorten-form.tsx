"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";

const schema = z.object({
  url: z
    .string()
    .trim()
    .url("Link chưa đúng định dạng. Hãy bắt đầu bằng https://"),
  alias: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9_-]{3,30}$/,
      "Tên riêng gồm 3–30 ký tự: chữ, số, - hoặc _"
    )
    .or(z.literal("")),
});
type FormValues = z.infer<typeof schema>;

type Result = { code: string; original: string };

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
    defaultValues: { url: "", alias: "" },
  });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    if (!token) return setHumanError(true);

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
            : data.message ?? "Có lỗi xảy ra, thử lại nhé."
        );
      }
      setResult({ code: data.code ?? data.alias, original: values.url });
      setCopied(false);
    } catch (e) {
      setServerError(
        e instanceof Error ? e.message : "Không kết nối được máy chủ."
      );
    } finally {
      // Token Turnstile chỉ dùng được 1 lần
      turnstile.current?.reset();
      setToken(null);
    }
  }

  const shortUrl = result ? `${API}/${result.code}` : "";

  async function copy() {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function again() {
    setResult(null);
    reset();
  }

  return (
    <div className="rounded-3xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0_0_var(--color-ink)] sm:p-7">
      {!result ? (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          <div>
            <label htmlFor="url" className="mb-1.5 block text-sm font-semibold">
              Link cần rút gọn
            </label>
            <input
              id="url"
              type="url"
              inputMode="url"
              autoFocus
              placeholder="https://trang-web.com/duong-dan-rat-dai..."
              aria-invalid={!!errors.url}
              className="w-full rounded-2xl border-2 border-ink bg-paper px-4 py-3.5 text-base outline-none transition focus:border-violet focus:ring-4 focus:ring-violet/20 aria-[invalid=true]:border-pop"
              {...register("url")}
            />
            {errors.url && (
              <p className="mt-1.5 text-sm text-red-600">
                {errors.url.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="alias"
              className="mb-1.5 block text-sm font-semibold"
            >
              Tên riêng{" "}
              <span className="font-normal text-ink/50">(không bắt buộc)</span>
            </label>
            <div className="flex items-stretch overflow-hidden rounded-2xl border-2 border-ink bg-paper focus-within:border-violet focus-within:ring-4 focus-within:ring-violet/20">
              <span className="flex items-center border-r-2 border-ink bg-lime px-3 text-sm font-medium">
                {API.replace(/^https?:\/\//, "")}/
              </span>
              <input
                id="alias"
                placeholder="ten-cua-ban"
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent px-3 py-3.5 outline-none"
                {...register("alias")}
              />
            </div>
            {errors.alias && (
              <p className="mt-1.5 text-sm text-red-600">
                {errors.alias.message}
              </p>
            )}
          </div>

          <div>
            <Turnstile
              ref={turnstile}
              siteKey={SITE_KEY}
              options={{ language: "vi", theme: "light" }}
              onSuccess={(t) => {
                setToken(t);
                setHumanError(false);
              }}
              onExpire={() => setToken(null)}
            />
            {humanError && (
              <p className="mt-1.5 text-sm text-red-600">
                Hãy tick ô xác minh bạn là người thật.
              </p>
            )}
          </div>

          {serverError && (
            <p
              role="alert"
              className="rounded-xl bg-pop/20 px-4 py-3 text-sm font-medium"
            >
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl border-2 border-ink bg-violet px-6 py-4 font-display text-lg font-bold text-white shadow-[4px_4px_0_0_var(--color-ink)] transition active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-60"
          >
            {isSubmitting ? "Đang rút gọn..." : "Rút gọn link"}
          </button>
        </form>
      ) : (
        <div className="space-y-5" aria-live="polite">
          <p className="truncate text-sm text-ink/50 line-through">
            {result.original}
          </p>

          <div className="squeeze flex items-center gap-2 rounded-2xl border-2 border-ink bg-lime px-4 py-3">
            <a
              href={shortUrl}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 flex-1 truncate font-display text-xl font-bold sm:text-2xl"
            >
              {shortUrl.replace(/^https?:\/\//, "")}
            </a>
            <button
              onClick={copy}
              className="shrink-0 rounded-xl border-2 border-ink bg-white px-4 py-2 text-sm font-semibold transition hover:bg-paper"
            >
              {copied ? "Đã chép" : "Sao chép"}
            </button>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-paper p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${API}/api/urls/${result.code}/qr`}
              alt="Mã QR của link gọn"
              className="size-28 rounded-lg bg-white p-1"
            />
            <div className="text-sm">
              <p className="font-semibold">Quét để mở link</p>
              <a
                href={`${API}/api/urls/${result.code}/qr`}
                download={`qr-${result.code}.png`}
                className="mt-1 inline-block text-violet underline underline-offset-2"
              >
                Tải mã QR
              </a>
            </div>
          </div>

          <button
            onClick={again}
            className="text-sm font-semibold underline underline-offset-4"
          >
            Rút gọn link khác
          </button>
        </div>
      )}
    </div>
  );
}
