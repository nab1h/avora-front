import Link from "next/link";
import { ArrowLeft, ArrowRight, TrendingUp } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { getArticles } from "@/lib/services/blog";

type Props = {
  locale: string;
};

export async function TrendingArticlesSection({ locale }: Props) {
  const { data } = await getArticles(locale);
  const articles = [...data]
    .sort(
      (first, second) =>
        second.views_count - first.views_count ||
        Date.parse(second.published_at) - Date.parse(first.published_at)
    )
    .slice(0, 3);

  if (articles.length === 0) return null;

  const isAr = locale === "ar";
  const ViewAllIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-20 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/70 pb-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {isAr ? "الأكثر قراءة" : "Most read"}
          </p>
          <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <TrendingUp className="size-6 text-primary" />
            {isAr ? "مقالات رائجة" : "Trending articles"}
          </h2>
          <p className="text-muted-foreground text-sm">
            {isAr
              ? "المقالات التي يقرأها زوارنا أكثر من غيرها."
              : "The stories our readers are enjoying most."}
          </p>
        </div>
        <Link
          href={`/${locale}/blog`}
          className="inline-flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 text-sm font-semibold transition-colors hover:border-primary/30 hover:bg-primary/5"
        >
          {isAr ? "كل المقالات" : "All articles"}
          <ViewAllIcon className="size-4 text-primary" />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} locale={locale} />
        ))}
      </div>
    </section>
  );
}
