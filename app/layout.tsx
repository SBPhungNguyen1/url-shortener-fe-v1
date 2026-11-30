import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import "./globals.css";
import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import RequestLocaleProvider from "@/components/providers/request-locale-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/toast";
import { QueryClientProvider } from "@tanstack/react-query";
import queryClient from "@/api/query-client";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "vietnamese"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "vietnamese"],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("index");

  return {
    title: t("meta_title"),
    description: t("meta_description"),
  };
}

// The locale comes from a cookie, so the document shell (including <html lang>)
// must be rendered per request. Allow this segment to block prerendering.
export const instant = false;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-dvh font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={null}>
            <QueryClientProvider client={queryClient}>
              <RequestLocaleProvider>
                <div className="flex min-h-dvh flex-col">
                  <Header />
                  <div className="flex-1">{children}</div>
                  {/* <Footer /> */}
                </div>
                <Toaster />
              </RequestLocaleProvider>
            </QueryClientProvider>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
