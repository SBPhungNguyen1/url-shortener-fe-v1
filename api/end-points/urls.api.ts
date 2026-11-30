import { UrlCreateFormValues, UrlCreateResponse } from "@/types/url.type";
import axiosClient from "../axios-client";

const urlApi = {
  create: async (data: UrlCreateFormValues): Promise<UrlCreateResponse> => {
    const response = await axiosClient.post<UrlCreateResponse>(
      `/api/urls`,
      data
    );
    return response.data;
  },
};

export default urlApi;
