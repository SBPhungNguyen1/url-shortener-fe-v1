import { minLength, z } from "zod";
import { DataResponse } from "./responses/data-response.type";

// /api/urls
// req
export const UrlCreateSchema = z.object({
  url: z
    .string()
    .trim()
    .url({ message: "validation_url_invalid" })
    .refine((value) => /^https?:\/\//i.test(value), {
      message: "validation_url_protocol",
    }),
  alias: z
    .string()
    .trim()
    .refine((value) => value === "" || value.length >= 5, {
      message: "validation_alias_min_length",
    })
    .optional(),

  turnstileToken: z.string().min(1),
});

export type UrlCreateFormValues = z.infer<typeof UrlCreateSchema>;

// res
export interface UrlCreateData {
  shorten_url: string;
  url: string;
  qr_image: string;
}

export type UrlCreateResponse = DataResponse<UrlCreateData>;
