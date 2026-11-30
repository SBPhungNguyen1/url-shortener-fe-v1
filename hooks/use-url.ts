import urlApi from "@/api/end-points/urls.api";
import { toast } from "@/components/ui/toast";
import { UrlCreateFormValues, UrlCreateResponse } from "@/types/url.type";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

const useUrl = () => {
  const t = useTranslations("index");

  const useUrlCreate = () => {
    return useMutation<UrlCreateResponse, Error, UrlCreateFormValues>({
      mutationFn: (data) => urlApi.create(data),

      onError(error) {
        console.error("URL creation error:", error);

        toast.add({
          type: "error",
          description: t("error_occurred_please_try_again_later"),
        });
      },
    });
  };

  return {
    useUrlCreate,
  };
};

export default useUrl;
