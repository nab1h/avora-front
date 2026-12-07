import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Calendar, Clock, Eye, Image as ImageIcon } from "lucide-react";
import type { ArticleListItem } from "@/types/blog";
import { getPublicAssetUrl } from "@/lib/services/public-assets";

type Props = {
  article: ArticleListItem;
  locale: string;
};

export function ArticleCard({ article, locale }: Props) {
  const isAr = locale === "ar";
  const featuredImageUrl = getPublicAssetUrl(article.featured_image);
  const ContinueIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border-border/70 bg-card/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/5">
      <Link
        href={`/${locale}/blog/${article.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-muted"
        aria-label={article.title}
      >
        {featuredImageUrl ? (
          <Image
            src={featuredImageUrl}
            alt={article.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/15 via-muted to-primary/5 text-primary/50">
            <ImageIcon className="size-12 stroke-[1.25]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10 opacity-70 transition-opacity group-hover:opacity-100" />
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          {article.category ? (
            <Badge className="border border-white/25 bg-background/90 text-foreground shadow-sm backdrop-blur hover:bg-background">
              {article.category.name}
            </Badge>
          ) : <span />}
          {article.is_featured && (
            <Badge className="border border-white/25 bg-primary text-primary-foreground shadow-sm">
              {isAr ? "مميز" : "Featured"}
            </Badge>
          )}
        </div>
      </Link>

      <CardHeader className="space-y-3 px-5 pb-2 pt-5">
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {article.published_at && (
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              {new Date(article.published_at).toLocaleDateString(
                isAr ? "ar-EG" : "en-US",
                { year: "numeric", month: "short", day: "numeric" }
              )}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {article.reading_time} {isAr ? "دقائق" : "min read"}
          </span>
        </div>

        <CardTitle className="line-clamp-2 text-lg leading-snug transition-colors group-hover:text-primary">
          <Link href={`/${locale}/blog/${article.slug}`}>
            {article.title}
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 px-5 pb-5 pt-2">
        {article.excerpt && (
          <p className="text-muted-foreground line-clamp-3 text-sm leading-7">
            {article.excerpt}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t border-border/60 px-5 py-4">
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Eye className="size-3.5" />
          {article.views_count} {isAr ? "مشاهدة" : "views"}
        </span>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-all group-hover:gap-2.5">
          {isAr ? "اقرأ المقال" : "Read article"}
          <ContinueIcon className="size-4" />
        </span>
      </CardFooter>
    </Card>
  );
}

export function FeaturedArticleCard({ article, locale }: Props) {
  const isAr = locale === "ar";
  const featuredImageUrl = getPublicAssetUrl(article.featured_image);
  const ContinueIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <Link
      href={`/${locale}/blog/${article.slug}`}
      className="group grid overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 lg:grid-cols-[1.05fr_0.95fr]"
    >
      <div className="relative min-h-64 overflow-hidden bg-muted sm:min-h-80 lg:min-h-[25rem]">
        {featuredImageUrl ? (
          <Image
            src={featuredImageUrl}
            alt={article.title}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            unoptimized
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 via-muted to-primary/5 text-primary/50">
            <ImageIcon className="size-16 stroke-[1.1]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
        <div className="absolute start-5 top-5">
          <Badge className="border border-white/25 bg-background/90 text-foreground shadow-sm backdrop-blur">
            {isAr ? "اختيار المحرر" : "Editor's pick"}
          </Badge>
        </div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        <div className="text-muted-foreground mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {article.category && (
            <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">
              {article.category.name}
            </span>
          )}
          {article.published_at && (
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              {new Date(article.published_at).toLocaleDateString(
                isAr ? "ar-EG" : "en-US",
                { year: "numeric", month: "long", day: "numeric" }
              )}
            </span>
          )}
        </div>
        <h2 className="text-2xl font-bold leading-tight tracking-tight transition-colors group-hover:text-primary sm:text-3xl lg:text-4xl">
          {article.title}
        </h2>
        {article.excerpt && (
          <p className="text-muted-foreground mt-4 line-clamp-3 text-sm leading-7 sm:text-base">
            {article.excerpt}
          </p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-5">
          <span className="text-muted-foreground flex items-center gap-2 text-xs">
            <Clock className="size-4" />
            {article.reading_time} {isAr ? "دقائق للقراءة" : "min read"}
            <span aria-hidden="true">·</span>
            <Eye className="size-4" />
            {article.views_count}
          </span>
          <span className="inline-flex items-center gap-2 font-semibold text-primary transition-all group-hover:gap-3">
            {isAr ? "اكتشف المقال" : "Explore article"}
            <ContinueIcon className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}