import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleCard } from "@/components/blog/article-card";
import { CopyLinkButton } from "@/components/blog/copy-link-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Eye,
  Languages,
  User,
} from "lucide-react";
import { getArticleBySlug } from "@/lib/services/blog";
import {
  getPublicAssetUrl,
  normalizePublicAssetUrlsInHtml,
} from "@/lib/services/public-assets";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const response = await getArticleBySlug(locale, slug);

  if (!response) {
    return { title: "Article Not Found" };
  }

  const { seo, featured_image } = response.data;
  const featuredImageUrl = getPublicAssetUrl(featured_image);

  return {
    title: seo.meta_title,
    description: seo.meta_description ?? undefined,
    alternates: {
      canonical: seo.canonical_url,
      languages: seo.alternates,
    },
    openGraph: {
      title: seo.meta_title,
      description: seo.meta_description ?? undefined,
      images: featuredImageUrl ? [featuredImageUrl] : [],
      type: "article",
    },
  };
}

export default async function SingleArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  const response = await getArticleBySlug(locale, slug);

  if (!response) {
    notFound();
  }

  const { data: article, related_articles } = response;
  const isAr = locale === "ar";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const featuredImageUrl = getPublicAssetUrl(article.featured_image);
  const ContinueIcon = isAr ? ArrowLeft : ArrowRight;
  const formattedDate = article.published_at
    ? new Date(article.published_at).toLocaleDateString(
        isAr ? "ar-EG" : "en-US",
        { year: "numeric", month: "long", day: "numeric" }
      )
    : null;

  // Schema.org JSON-LD لتحسين الأرشفة في Google
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.seo.meta_title || article.title,
    description: article.seo.meta_description || article.excerpt || undefined,
    image: featuredImageUrl ? [featuredImageUrl] : undefined,
    datePublished: article.published_at,
    inLanguage: article.locale,
    author: article.author
      ? { "@type": "Person", name: article.author.name }
      : undefined,
  };

  return (
    <article className="container mx-auto max-w-7xl px-4 pb-16 pt-6 sm:pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav
        aria-label={isAr ? "التنقل بين المقالات" : "Article navigation"}
        className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4"
      >
        <Link
          href={`/${locale}/blog`}
          className={buttonVariants({ variant: "ghost", size: "sm", className: "rounded-xl" })}
        >
          <BackIcon className="me-1.5 h-4 w-4" />
          {isAr ? "العودة للمدونة" : "Back to Blog"}
        </Link>

        <div className="flex items-center gap-2">
          <CopyLinkButton locale={locale} />

          {article.translation && (
            <Link
              href={`/${article.translation.locale}/blog/${article.translation.slug}`}
              className={buttonVariants({ variant: "outline", size: "sm", className: "rounded-xl" })}
            >
              <Languages className="me-1.5 h-4 w-4" />
              {article.translation.locale === "en"
                ? "Read in English"
                : "اقرأ بالعربية"}
            </Link>
          )}
        </div>
      </nav>

      <header className="mx-auto max-w-5xl space-y-6 py-10 text-center sm:py-14">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {article.category && (
            <Link href={`/${locale}/blog?category=${article.category.slug}`}>
              <Badge variant="secondary" className="rounded-full px-3 py-1">
                {article.category.name}
              </Badge>
            </Link>
          )}
          {article.is_featured && (
            <Badge className="rounded-full px-3 py-1">
              {isAr ? "مقال مميز" : "Featured"}
            </Badge>
          )}
        </div>

        <h1 className="text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="text-muted-foreground mx-auto max-w-3xl text-base leading-8 sm:text-lg">
            {article.excerpt}
          </p>
        )}

        <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-5 gap-y-3 pt-1 text-sm">
          {article.author && (
            <span className="flex items-center gap-2 font-medium text-foreground">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <User className="size-4" />
              </span>
              {article.author.name}
            </span>
          )}
          {formattedDate && (
            <span className="flex items-center gap-1.5">
              <Calendar className="size-4" />
              {formattedDate}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" />
            {article.reading_time} {isAr ? "دقائق للقراءة" : "min read"}
          </span>
          <span className="flex items-center gap-1.5">
            <Eye className="size-4" />
            {article.views_count} {isAr ? "مشاهدة" : "views"}
          </span>
        </div>
      </header>

      {featuredImageUrl && (
        <figure className="relative mx-auto mb-12 aspect-[16/8] max-h-[38rem] overflow-hidden rounded-3xl border border-border/70 bg-muted shadow-xl shadow-black/5">
          <Image
            src={featuredImageUrl}
            alt={article.title}
            fill
            sizes="(max-width: 1280px) 100vw, 1200px"
            loading="eager"
            unoptimized
            className="object-cover"
          />
        </figure>
      )}

      <div
        dir={article.locale === "ar" ? "rtl" : "ltr"}
        className="article-content mx-auto max-w-[74ch] rounded-3xl border border-border/60 bg-card px-5 py-7 shadow-sm sm:px-10 sm:py-10 lg:px-14 lg:py-12"
        dangerouslySetInnerHTML={{
          __html: normalizePublicAssetUrlsInHtml(article.content),
        }}
      />

      {article.cta && (
        <div className="mx-auto mt-10 flex max-w-[74ch] flex-col items-start justify-between gap-5 rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/10 via-card to-muted/70 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {isAr ? "الخطوة التالية" : "What’s next"}
            </p>
            <p className="text-base font-semibold sm:text-lg">{article.cta.text}</p>
          </div>
          <a
            href={article.cta.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ className: "h-11 shrink-0 rounded-xl px-5" })}
          >
            {isAr ? "اكتشف المزيد" : "Learn More"}
            <ContinueIcon className="ms-2 size-4" />
          </a>
        </div>
      )}

      {article.tags.length > 0 && (
        <div className="mx-auto mt-10 flex max-w-[74ch] flex-wrap items-center gap-2 border-t border-border/70 pt-6">
          <span className="text-muted-foreground me-1 text-sm font-medium">
            {isAr ? "الوسوم:" : "Topics:"}
          </span>
          {article.tags.map((tag) => (
            <Link key={tag.id} href={`/${locale}/blog?tag=${tag.slug}`}>
              <Badge variant="outline" className="rounded-full px-3 py-1.5 transition-colors hover:border-primary/30 hover:bg-primary/5">
                #{tag.name}
              </Badge>
            </Link>
          ))}
        </div>
      )}

      {related_articles.length > 0 && (
        <section className="mt-16 space-y-6 border-t border-border/70 pt-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              {isAr ? "واصل القراءة" : "Keep exploring"}
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isAr ? "مقالات قد تعجبك" : "You might also like"}
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related_articles.map((related) => (
              <ArticleCard key={related.id} article={related} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}