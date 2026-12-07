import { api } from "./api";

export type CategoryOption = {
  id: number;
  name: string;
  slug: string;
};

export type AdminArticle = {
  id: number;
  locale: "ar" | "en";
  status: "draft" | "published" | "scheduled";
  title: string;
  slug: string;
  excerpt: string | null;
  content?: string;
  featured_image: string | null;
  reading_time: number;
  views_count: number;
  is_featured: boolean;
  published_at: string | null;
  deleted_at?: string | null;
  category: {
    id: number;
    name: string;
    slug: string;
  } | null;
  author: {
    id: number;
    name: string;
  } | null;
  translation: {
    id: number;
    slug: string;
    locale: "ar" | "en";
  } | null;
  tags?: {
    id: number;
    name: string;
    slug: string;
  }[];
  cta?: {
    text: string;
    url: string;
  } | null;
  seo?: {
    meta_title: string;
    meta_description: string | null;
    canonical_url: string;
  };
};

export type AdminArticlesParams = {
  page?: number;
  per_page?: number;
  status?: string;
  category_id?: string;
  search?: string;
};

export type ArticleFormPayload = {
  category_id: string | number;
  locale: "ar";
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  featured_image?: File | null;
  remove_image?: boolean;
  status: "draft" | "published" | "scheduled";
  published_at?: string;
  is_featured: boolean;
  cta_text?: string;
  cta_url?: string;
  meta_title?: string;
  meta_description?: string;
  tags: string[];
};

function buildArticleFormData(
  data: ArticleFormPayload,
  isUpdate = false
): FormData {
  const formData = new FormData();

  if (isUpdate) {
    formData.append("_method", "PUT");
  }

  formData.append("category_id", String(data.category_id));
  formData.append("locale", "ar");
  formData.append("title", data.title);
  formData.append("content", data.content);
  formData.append("status", data.status);
  formData.append("is_featured", data.is_featured ? "1" : "0");

  if (data.slug) formData.append("slug", data.slug);
  if (data.excerpt) formData.append("excerpt", data.excerpt);
  if (data.published_at) formData.append("published_at", data.published_at);
  if (data.cta_text) formData.append("cta_text", data.cta_text);
  if (data.cta_url) formData.append("cta_url", data.cta_url);
  if (data.meta_title) formData.append("meta_title", data.meta_title);
  if (data.meta_description) {
    formData.append("meta_description", data.meta_description);
  }

  if (data.featured_image instanceof File) {
    formData.append("featured_image", data.featured_image);
  }
  if (data.remove_image) {
    formData.append("remove_image", "1");
  }

  data.tags.forEach((tag) => {
    formData.append("tags[]", tag);
  });

  return formData;
}

export const articlesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCategoriesList: builder.query<{ data: CategoryOption[] }, void>({
      query: () => ({
        url: "/categories",
        headers: { "Accept-Language": "ar" },
      }),
    }),

    getAdminArticles: builder.query<
      {
        data: AdminArticle[];
        meta: {
          current_page: number;
          last_page: number;
          per_page: number;
          total: number;
        };
      },
      AdminArticlesParams | void
    >({
      query: (params) => ({
        url: "/admin/articles",
        params: { ...(params || {}), locale: "ar" },
        headers: { "Accept-Language": "ar" },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Articles" as const,
                id,
              })),
              { type: "Articles", id: "LIST" },
            ]
          : [{ type: "Articles", id: "LIST" }],
    }),

    getAdminArticle: builder.query<{ data: AdminArticle }, string | number>({
      query: (id) => ({
        url: `/admin/articles/${id}`,
        headers: { "Accept-Language": "ar" },
      }),
      providesTags: (_result, _error, id) => [{ type: "Articles", id }],
    }),

    createArticle: builder.mutation<{ data: AdminArticle }, ArticleFormPayload>(
      {
        query: (data) => ({
          url: "/admin/articles",
          method: "POST",
          body: buildArticleFormData(data, false),
        }),
        invalidatesTags: [{ type: "Articles", id: "LIST" }],
      }
    ),

    updateArticle: builder.mutation<
      { data: AdminArticle },
      { id: string | number; data: ArticleFormPayload }
    >({
      query: ({ id, data }) => ({
        url: `/admin/articles/${id}`,
        method: "POST",
        body: buildArticleFormData(data, true),
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Articles", id },
        { type: "Articles", id: "LIST" },
      ],
    }),

    deleteArticle: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `/admin/articles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        { type: "Articles", id: "LIST" },
        { type: "Articles", id: "TRASHED" },
      ],
    }),

    getTrashedArticles: builder.query<
      {
        data: AdminArticle[];
        meta: {
          current_page: number;
          last_page: number;
          per_page: number;
          total: number;
        };
      },
      AdminArticlesParams | void
    >({
      query: (params) => ({
        url: "/admin/articles/trashed",
        params: { ...(params || {}), locale: "ar" },
        headers: { "Accept-Language": "ar" },
      }),
      providesTags: [{ type: "Articles", id: "TRASHED" }],
    }),

    restoreArticle: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `/admin/articles/${id}/restore`,
        method: "POST",
      }),
      invalidatesTags: [
        { type: "Articles", id: "TRASHED" },
        { type: "Articles", id: "LIST" },
      ],
    }),

    forceDeleteArticle: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `/admin/articles/${id}/force`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Articles", id: "TRASHED" }],
    }),


    uploadArticleImage: builder.mutation<{ url: string }, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("image", file);

        return {
          url: "/admin/articles/upload-image",
          method: "POST",
          body: formData,
        };
      },
    }),
  }),
});

export const {
  useGetCategoriesListQuery,
  useGetAdminArticlesQuery,
  useGetAdminArticleQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation,
  useGetTrashedArticlesQuery,
  useRestoreArticleMutation,
  useForceDeleteArticleMutation,
  useUploadArticleImageMutation,
} = articlesApi;