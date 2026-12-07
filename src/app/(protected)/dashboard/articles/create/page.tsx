"use client";

import { ArticleForm } from "@/components/dashboard/articles/article-form";

export default function CreateArticlePage() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-bold">
        إضافة مقال جديد
      </h1>

      <ArticleForm />
    </div>
  );
}