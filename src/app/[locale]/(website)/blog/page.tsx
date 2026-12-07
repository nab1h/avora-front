import type { Metadata } from "next";
import Link from "next/link";

import {
  ArticleCard,
  FeaturedArticleCard,
} from "@/components/blog/article-card";
import { BlogFilters } from "@/components/blog/blog-filters";
import { buttonVariants } from "@/components/ui/button";
import { getArticles, getBlogCategories } from "@/lib/services/blog";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpenText, Sparkles } from "lucide-react";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    tag?: string;
    search?: string;
    featured?: string;
    page?: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  return {
    title: isAr ? "المدونة والمقالات" : "Blog & Articles",
    description: isAr
      ? "أحدث المقالات والأدلة والنصائح العملية."
      : "Latest articles, guides, and practical insights.",
  };
}

export default async function BlogPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  const isAr = locale === "ar";

  const [categories, articlesResponse] = await Promise.all([
    getBlogCategories(locale),
    getArticles(locale, resolvedSearchParams),
  ]);

  const { data: articles, meta } = articlesResponse;
  const featuredArticle = articles.find((article) => article.is_featured);
  const visibleArticles = featuredArticle
    ? articles.filter((article) => article.id !== featuredArticle.id)
    : articles;
  const ContinueIcon = isAr ? ArrowLeft : ArrowRight;

  const buildPageHref = (page: number) => {
    const query = new URLSearchParams();
    if (resolvedSearchParams.category) {
      query.set("category", resolvedSearchParams.category);
    }
    if (resolvedSearchParams.tag) query.set("tag", resolvedSearchParams.tag);
    if (resolvedSearchParams.search) {
      query.set("search", resolvedSearchParams.search);
    }
    if (resolvedSearchParams.featured) {
      query.set("featured", resolvedSearchParams.featured);
    }
    query.set("page", String(page));
    return `/${locale}/blog?${query.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pb-16 pt-8 sm:pt-12">
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-muted/70 px-6 py-10 shadow-sm sm:px-10 sm:py-14 lg:px-14 lg:py-16">
        <div className="pointer-events-none absolute -end-24 -top-32 -z-10 size-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 start-1/3 -z-10 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/70 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-primary shadow-sm backdrop-blur">
              <Sparkles className="size-3.5" />
              {isAr ? "مجلة أفورا" : "AVORA JOURNAL"}
            </span>
            <div className="space-y-3">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                {isAr ? "أفكار تستحق" : "Ideas worth"}
                <span className="block text-primary">
                  {isAr ? "القراءة." : "reading."}
                </span>
              </h1>
              <p className="text-muted-foreground max-w-2xl text-base leading-8 sm:text-lg">
                {isAr
                  ? "رؤى عملية، وأفكار جديدة، وحكايات من عالمنا — اقرأ ما يلهم خطوتك القادمة."
                  : "Fresh perspectives, practical guides, and stories from our world — find the insight for your next move."}
              </p>
            </div>
            <Link
              href="#latest-articles"
              className={buttonVariants({ className: "mt-2 h-11 rounded-xl px-5 shadow-sm" })}
            >
              {isAr ? "تصفح المقالات" : "Explore articles"}
              <ArrowDown className="ms-2 size-4" />
            </Link>
          </div>

          <div className="hidden min-w-48 rounded-2xl border border-border/70 bg-background/70 p-5 shadow-sm backdrop-blur sm:block">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpenText className="size-5" />
            </div>
            <p className="text-3xl font-bold tracking-tight">{meta.total}</p>
            <p className="text-muted-foreground mt-1 text-sm">
              {isAr ? "مقالًا لتكتشفه" : "articles to explore"}
            </p>
          </div>
        </div>
      </section>

      <BlogFilters locale={locale} categories={categories} />

      {featuredArticle && (
        <section className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="size-1.5 rounded-full bg-primary" />
            <p className="text-muted-foreground text-sm font-semibold">
              {isAr ? "من اختيارنا" : "Handpicked for you"}
            </p>
          </div>
          <FeaturedArticleCard article={featuredArticle} locale={locale} />
        </section>
      )}

      <section id="latest-articles" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              {isAr ? "من المكتبة" : "From the journal"}
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isAr ? "أحدث المقالات" : "Latest articles"}
            </h2>
          </div>
          <span className="text-muted-foreground text-sm">
            {isAr ? `${meta.total} مقال` : `${meta.total} articles`}
          </span>
        </div>

        {articles.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed bg-muted/20 px-6 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <BookOpenText className="size-6" />
            </div>
            <h3 className="text-lg font-semibold">
              {isAr ? "لا توجد مقالات هنا بعد" : "No articles here yet"}
            </h3>
            <p className="text-muted-foreground mt-2 max-w-md text-sm leading-6">
              {isAr
                ? "جرّب تغيير كلمات البحث أو اختيار تصنيف آخر."
                : "Try changing your search or choosing a different category."}
            </p>
          </div>
        ) : visibleArticles.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleArticles.map((article) => (
              <ArticleCard key={article.id} article={article} locale={locale} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground rounded-2xl border border-dashed py-8 text-center text-sm">
            {isAr ? "هذا كل ما لدينا في هذه الصفحة." : "That’s all on this page."}
          </p>
        )}
      </section>

      {meta.last_page > 1 && (
        <nav
          aria-label={isAr ? "صفحات المقالات" : "Article pages"}
          className="flex items-center justify-center gap-3 pt-2"
        >
          {meta.current_page > 1 && (
            <Link
              href={buildPageHref(meta.current_page - 1)}
              className={buttonVariants({ variant: "outline", className: "rounded-xl" })}
            >
              {isAr ? "السابق" : "Previous"}
            </Link>
          )}

          <span className="rounded-xl border bg-card px-4 py-2 text-sm font-medium tabular-nums">
            {meta.current_page} <span className="text-muted-foreground">/</span>{" "}
            {meta.last_page}
          </span>

          {meta.current_page < meta.last_page && (
            <Link
              href={buildPageHref(meta.current_page + 1)}
              className={buttonVariants({ variant: "outline", className: "rounded-xl" })}
            >
              {isAr ? "التالي" : "Next"}
              <ContinueIcon className="ms-2 size-4" />
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}