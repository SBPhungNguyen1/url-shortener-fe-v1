import { getTranslations } from "next-intl/server";
import { Check, Link2 } from "lucide-react";

import { ShortenForm } from "@/components/forms/shorten-form";

export default async function Home() {
  const t = await getTranslations("index");

  const features = [
    "hero_feature_free",
    "hero_feature_no_signup",
    "hero_feature_qr",
  ] as const;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:flex lg:min-h-[calc(100dvh-8.25rem)] lg:items-center lg:px-8 lg:py-8">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-12">
        <section className="order-2 min-w-0 space-y-5 text-center lg:order-1 lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
            <Link2 className="size-3.5" aria-hidden="true" />
            {t("hero_eyebrow")}
          </span>

          <h1 className="text-balance font-heading text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            {t("hero_title_1")}
            <br />
            <span className="text-muted-foreground">{t("hero_title_2")}</span>
          </h1>

          <p className="mx-auto max-w-prose text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
            {t("hero_subtitle")}
          </p>

          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start">
            {features.map((feature) => (
              <li key={feature} className="inline-flex items-center gap-1.5">
                <Check
                  className="size-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                {t(feature)}
              </li>
            ))}
          </ul>
        </section>

        <section className="order-1 -mx-2 w-[calc(100%+1rem)] min-w-0 max-w-xl sm:mx-auto sm:w-full lg:order-2 lg:max-w-none">
          <ShortenForm />
        </section>
      </div>
    </main>
  );
}
