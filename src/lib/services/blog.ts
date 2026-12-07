import type {
  BlogCategory,
  PaginatedArticles,
  SingleArticleResponse,
} from "@/types/blog";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export async function getBlogCategories(
  locale: string
): Promise<BlogCategory[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/categories?for_blog=1`, {
      headers: {
        Accept: "application/json",
        "Accept-Language": locale,
      },
      next: { revalidate: 300 },
    });

    if (!res.ok) return [];
    const json = await res.json();
    return json.data ?? [];
  } catch {
    return [];
  }
}

export async function getArticles(
  locale: string,
  params: {
    category?: string;
    tag?: string;
    search?: string;
    featured?: string;
    page?: string;
  } = {}
): Promise<PaginatedArticles> {
  const query = new URLSearchParams();

  if (params.category) query.set("category", params.category);
  if (params.tag) query.set("tag", params.tag);
  if (params.search) query.set("search", params.search);
  if (params.featured) query.set("featured", params.featured);
  if (params.page) query.set("page", params.page);

  const queryString = query.toString();
  const url = `${API_BASE_URL}/articles${queryString ? `?${queryString}` : ""}`;

  try {
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "Accept-Language": locale,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        data: [],
        meta: { current_page: 1, last_page: 1, per_page: 12, total: 0 },
      };
    }

    return res.json();
  } catch {
    return {
      data: [],
      meta: { current_page: 1, last_page: 1, per_page: 12, total: 0 },
    };
  }
}

export async function getArticleBySlug(
  locale: string,
  slug: string
): Promise<SingleArticleResponse | null> {
  const cleanSlug = encodeURIComponent(decodeURIComponent(slug));

  try {
    const res = await fetch(`${API_BASE_URL}/articles/${cleanSlug}`, {
      headers: {
        Accept: "application/json",
        "Accept-Language": locale,
      },
      cache: "no-store",
    });

    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}