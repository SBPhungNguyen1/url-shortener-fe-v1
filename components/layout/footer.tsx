import { getTranslations } from "next-intl/server";

export default async function Footer() {
  const t = await getTranslations("index");

  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-1.5 px-4 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <p className="font-medium text-foreground/80">
          {t("footer_tagline")}
        </p>
        <p>{t("footer_built_with")}</p>
      </div>
    </footer>
  );
}
