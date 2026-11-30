"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { CircleFlag } from "react-circle-flags";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

const LOCALE_COOKIE = "locale";
const ONE_YEAR = 60 * 60 * 24 * 365;

export default function Header() {
  const router = useRouter();
  const t = useTranslations("index");
  const locale = useLocale();

  const [isSwitchingLocale, startLocaleSwitch] = useTransition();

  const { resolvedTheme, setTheme } = useTheme();

  const nextLocale = locale === "vi" ? "en" : "vi";
  const nextLocaleLabel =
    nextLocale === "vi" ? t("language_vietnamese") : t("language_english");

  function handleToggleLang() {
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=${ONE_YEAR}; samesite=lax`;

    startLocaleSwitch(() => {
      router.refresh();
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image
            src="/images/logo.png"
            width={36}
            height={36}
            alt=""
            priority
            unoptimized
            className="size-9 shrink-0 rounded-lg object-contain"
          />

          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-base font-semibold tracking-tight">
              BonLink
            </span>
            <span className="hidden truncate text-[11px] text-muted-foreground sm:block">
              {t("brand_tagline")}
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            className="relative size-10 text-muted-foreground hover:text-foreground"
            aria-label={t("toggle_theme")}
            title={t("toggle_theme")}
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />

          <Button
            type="button"
            variant="ghost"
            disabled={isSwitchingLocale}
            className="h-10 gap-2 px-2.5 text-muted-foreground hover:text-foreground"
            aria-label={t("switch_language_to", { language: nextLocaleLabel })}
            title={t("switch_language_to", { language: nextLocaleLabel })}
            onClick={handleToggleLang}
          >
            <CircleFlag
              countryCode={locale === "vi" ? "vn" : "gb"}
              className="size-4 shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold uppercase tracking-wide">
              {locale}
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}
