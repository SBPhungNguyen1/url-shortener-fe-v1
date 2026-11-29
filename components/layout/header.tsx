"use client";
import Image from "next/image";
import { Button } from "../ui/button";
import { clsx } from "cn";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { CircleFlag } from "react-circle-flags";
import { useLangStore } from "@/stores/use-lang-store";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();
  const t = useTranslations("index");

  const { setTheme, theme } = useTheme();

  const language = useLangStore((state) => state.language);
  const toggleLanguage = useLangStore((state) => state.changeLang);

  const handleToggleLang = () => {
    if (language === "vi") {
      toggleLanguage("en");
    } else {
      toggleLanguage("vi");
    }
    console.log(language);
    router.refresh();
  };

  const darkButtonItem =
    "text-gray-800 hover:bg-gray-100 hover:text-black dark:bg-gray-800 dark:hover:bg-gray-900 dark:text-white";

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 dark:bg-gray-800">
      <div className="flex items-center gap-x-4">
        <Image
          src={"/images/logo.png"}
          width={140}
          height={48}
          alt="logo"
          className="object-contain h-9 w-auto max-w-[120px] md:max-w-[140px]"
          unoptimized
        />
        <h1 className="font-bold text-xl">BonLink</h1>
      </div>

      <div className="flex space-x-0.5 md:space-x-2">
        <Button
          suppressHydrationWarning
          variant="outline"
          className={clsx(
            "text-xl bg-inherit border-gray-200 shadow-md",
            darkButtonItem
          )}
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          type="button"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        <Button
          className={clsx(
            "text-xl bg-inherit border-gray-200 shadow-md",
            darkButtonItem
          )}
          variant="outline"
          size="icon"
          onClick={handleToggleLang}
          type="button"
        >
          <CircleFlag
            countryCode={language === "vi" ? "vn" : "uk"}
            className="h-4 w-4"
          />
        </Button>
      </div>
    </header>
  );
}
