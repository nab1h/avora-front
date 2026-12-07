"use client";

import { useParams, useSearchParams } from "next/navigation";
import { ArticleForm } from "@/components/dashboard/articles/article-form";

export default function CreateArticlePage() {
  const { locale } = useParams<{ locale: string }>();
  const searchParams = useSearchParams();

  const translationId = searchParams.get("translation_id");
  const paramLocale = searchParams.get("locale");
  const categoryId = searchParams.get("category_id");

  const defaultLocale =
    paramLocale === "ar" || paramLocale === "en"
      ? paramLocale
      : locale === "en"
        ? "en"
        : "ar";

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-bold">
        {locale === "ar" ? "إضافة مقال جديد" : "Create New Article"}
      </h1>

      <ArticleForm
        locale={locale}
        defaultTranslationId={translationId}
        defaultLocale={defaultLocale}
        defaultCategoryId={categoryId}
      />
    </div>
  );
}