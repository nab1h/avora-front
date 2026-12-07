"use client";

import { ArticleForm } from "@/components/dashboard/articles/article-form";

export default function CreateArticlePage() {
  return (
    <div dir="ltr" className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-bold">
        Create Article
      </h1>

      <ArticleForm />
    </div>
  );
}