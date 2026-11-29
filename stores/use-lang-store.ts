import { create } from "zustand";
import { persist } from "zustand/middleware";

type LangStore = {
  language: string;
  changeLang: (language: string) => void;
};

export const useLangStore = create<LangStore>()(
  persist(
    (set) => ({
      language: "en",
      changeLang: (language) => {
        set({ language });
        if (typeof window !== "undefined") {
          document.cookie = `locale=${language}; path=/; max-age=31536000`;
        }
      },
    }),
    {
      name: "general-store",
    }
  )
);
