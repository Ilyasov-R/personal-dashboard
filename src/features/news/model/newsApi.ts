import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { NewsResponse } from "../lib/news";

export const newsApi = createApi({
  reducerPath: "newsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/" }),
  endpoints: (builder) => ({
    getNews: builder.query<NewsResponse, void>({
      query: () => "news",
    }),
  }),
});

export const { useGetNewsQuery } = newsApi;
