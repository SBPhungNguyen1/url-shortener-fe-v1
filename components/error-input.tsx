"use client";

import { useTranslations } from "next-intl";
import { FieldError } from "react-hook-form";

export default function ErrorInput({
  id,
  inputError,
}: {
  id?: string;
  inputError: FieldError | undefined;
}) {
  const t = useTranslations("index");

  if (!inputError) return null;

  const message = inputError.message;

  return (
    <p id={id} className="text-sm font-medium text-destructive">
      {message && t.has(message) ? t(message) : message}
    </p>
  );
}
