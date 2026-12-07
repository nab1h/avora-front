"use client";

import { useParams } from "next/navigation";
import { useGetAdminArticleQuery } from "@/lib/services/articles-api";
import { ArticleForm } from "@/components/dashboard/articles/article-form";
import { Spinner } from "@/components/ui/spinner";

export default function EditArticlePage() {
  const { locale, id } = useParams<{ locale: string; id: string }>();
  const { data, isLoading, isError } = useGetAdminArticleQuery(id);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="text-destructive py-12 text-center">
        {locale === "ar" ? "المقال غير موجود" : "Article not found"}
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-bold">
        {locale === "ar" ? "تعديل المقال" : "Edit Article"}
      </h1>

      <ArticleForm locale={locale} initialData={data.data} />
    </div>
  );
}