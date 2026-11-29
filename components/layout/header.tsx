import Image from "next/image";
import React from "react";
import { Button } from "../ui/button";
import { clsx } from "cn";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function Header() {
  const { setTheme, theme } = useTheme();

  const darkButtonItem =
    "text-gray-800 hover:bg-gray-100 hover:text-black dark:bg-gray-800 dark:hover:bg-gray-900 dark:text-white";

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 dark:bg-gray-800">
      <div className="flex items-center gap-2 sm:gap-4 md:gap-8 min-w-0">
        <Image
          src={"/images/logo.png"}
          width={140}
          height={48}
          alt="logo"
          className="object-contain h-9 w-auto max-w-[120px] md:max-w-[140px]"
          unoptimized
        />

        <div className="flex space-x-0.5 md:space-x-2">
          <Button
            suppressHydrationWarning
            variant="outline"
            className={clsx("text-xl bg-inherit", darkButtonItem)}
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            type="button"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>
    </header>
  );
}
