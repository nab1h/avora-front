"use client";

import { useParams } from "next/navigation";
import { useGetAdminArticleQuery } from "@/lib/services/articles-api";
import { ArticleForm } from "@/components/dashboard/articles/article-form";
import { Spinner } from "@/components/ui/spinner";

export default function EditArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useGetAdminArticleQuery(id);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (isError || !data?.data || data.data.locale !== "ar") {
    return (
      <div className="text-destructive py-12 text-center">
        المقال غير موجود
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-bold">
        تعديل المقال
      </h1>

      <ArticleForm initialData={data.data} />
    </div>
  );
}