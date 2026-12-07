export type BlogCategory = {
  id: number;
  name: string;
  slug: string;
  articles_count?: number;
};

export type BlogTag = {
  id: number;
  name: string;
  slug: string;
};

export type ArticleListItem = {
  id: number;
  locale: "ar" | "en";
  title: string;
  slug: string;
  excerpt: string | null;
  featured_image: string | null;
  reading_time: number;
  views_count: number;
  is_featured: boolean;
  published_at: string;
  category: {
    id: number;
    name: string;
    slug: string;
  } | null;
  author: {
    id: number;
    name: string;
  } | null;
};

export type ArticleDetail = ArticleListItem & {
  content: string;
  translation: {
    id: number;
    slug: string;
    locale: "ar" | "en";
  } | null;
  tags: BlogTag[];
  cta: {
    text: string;
    url: string;
  } | null;
  seo: {
    meta_title: string;
    meta_description: string | null;
    canonical_url: string;
    alternates?: Record<string, string>;
  };
};

export type PaginatedArticles = {
  data: ArticleListItem[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

export type SingleArticleResponse = {
  data: ArticleDetail;
  related_articles: ArticleListItem[];
};