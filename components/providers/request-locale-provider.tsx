import { getLocale, getMessages } from "next-intl/server";
import LocaleProvider from "./locale-provider";
import type { ReactNode } from "react";

export default async function RequestLocaleProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);

  return (
    <LocaleProvider locale={locale} messages={messages}>
      {children}
    </LocaleProvider>
  );
}
