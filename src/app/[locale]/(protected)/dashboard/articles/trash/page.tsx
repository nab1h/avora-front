"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  useForceDeleteArticleMutation,
  useGetTrashedArticlesQuery,
  useRestoreArticleMutation,
} from "@/lib/services/articles-api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ArrowRight, RotateCcw, Search, Trash2 } from "lucide-react";
import { getPublicAssetUrl } from "@/lib/services/public-assets";

export default function TrashedArticlesPage() {
  const { locale } = useParams<{ locale: string }>();
  const isAr = locale === "ar";

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading, isFetching } = useGetTrashedArticlesQuery({
    page,
    search: search || undefined,
  });

  const [restoreArticle, { isLoading: isRestoring }] =
    useRestoreArticleMutation();
  const [forceDeleteArticle, { isLoading: isForceDeleting }] =
    useForceDeleteArticleMutation();

  const articles = data?.data ?? [];
  const meta = data?.meta;

  const handleRestore = async (id: number) => {
    try {
      await restoreArticle(id).unwrap();
      toast.success(
        isAr ? "تم استرجاع المقال بنجاح" : "Article restored successfully"
      );
    } catch {
      toast.error(isAr ? "فشل استرجاع المقال" : "Failed to restore article");
    }
  };

  const confirmForceDelete = (id: number, title: string) => {
    toast.warning(
      isAr
        ? `سيتم حذف "${title}" وصورته نهائيًا ولا يمكن استرجاعهما.`
        : `"${title}" and its image will be permanently deleted and cannot be recovered.`,
      {
        duration: 10000,
        action: {
          label: isAr ? "حذف نهائي" : "Delete permanently",
          onClick: () => {
            void forceDeleteArticleNow(id);
          },
        },
        cancel: {
          label: isAr ? "إلغاء" : "Cancel",
          onClick: () => {},
        },
        actionButtonStyle: {
          background: "var(--destructive)",
          color: "var(--destructive-foreground)",
        },
      }
    );
  };

  const forceDeleteArticleNow = async (id: number) => {
    try {
      await forceDeleteArticle(id).unwrap();
      toast.success(
        isAr ? "تم حذف المقال نهائياً" : "Article permanently deleted"
      );
    } catch {
      toast.error(isAr ? "فشل الحذف النهائي" : "Failed to delete permanently");
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {isAr ? "سلة محذوفات المقالات" : "Trashed Articles"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {isAr
              ? "استرجاع المقالات المحذوفة أو حذفها نهائياً من قاعدة البيانات"
              : "Restore deleted articles or permanently remove them"}
          </p>
        </div>

        <Link
          href={`/${locale}/dashboard/articles`}
          className={buttonVariants({ variant: "outline" })}
        >
          <ArrowRight className="me-2 h-4 w-4" />
          {isAr ? "العودة للمقالات" : "Back to Articles"}
        </Link>
      </div>

      {/* البحث */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative max-w-md">
            <Search className="text-muted-foreground absolute top-3 start-3 h-4 w-4" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                isAr ? "بحث في المحذوفات..." : "Search trashed articles..."
              }
              className="ps-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* جدول المحذوفات */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">
            {isAr ? "المقالات المحذوفة" : "Deleted Articles"}
            {meta && (
              <span className="text-muted-foreground ms-2 text-sm font-normal">
                ({meta.total})
              </span>
            )}
          </CardTitle>
          {isFetching && <Spinner />}
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : articles.length === 0 ? (
            <div className="text-muted-foreground py-12 text-center text-sm">
              {isAr ? "سلة المحذوفات فارغة" : "Trash is empty"}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b text-start">
                  <tr className="text-muted-foreground">
                    <th className="px-3 pb-3 text-start font-medium">
                      {isAr ? "المقال" : "Article"}
                    </th>
                    <th className="px-3 pb-3 text-start font-medium">
                      {isAr ? "اللغة" : "Lang"}
                    </th>
                    <th className="px-3 pb-3 text-start font-medium">
                      {isAr ? "القسم" : "Category"}
                    </th>
                    <th className="px-3 pb-3 text-start font-medium">
                      {isAr ? "تاريخ الحذف" : "Deleted At"}
                    </th>
                    <th className="px-3 pb-3 text-end font-medium">
                      {isAr ? "إجراءات" : "Actions"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {articles.map((article) => (
                    <tr key={article.id} className="hover:bg-muted/40">
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          {getPublicAssetUrl(article.featured_image) && (
                            <img
                              src={getPublicAssetUrl(article.featured_image) ?? ""}
                              alt={article.title}
                              className="h-11 w-16 rounded object-cover opacity-75"
                            />
                          )}
                          <div>
                            <p className="line-clamp-1 font-medium">
                              {article.title}
                            </p>
                            <p className="text-muted-foreground line-clamp-1 text-xs">
                              /{article.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <Badge variant="outline" className="uppercase">
                          {article.locale}
                        </Badge>
                      </td>

                      <td className="px-3 py-3.5">
                        {article.category?.name ?? "-"}
                      </td>

                      <td className="text-muted-foreground px-3 py-3.5 text-xs">
                        {article.deleted_at
                          ? new Date(article.deleted_at).toLocaleDateString(
                              isAr ? "ar-EG" : "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )
                          : "-"}
                      </td>

                      <td className="px-3 py-3.5 text-end">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isRestoring}
                            onClick={() => handleRestore(article.id)}
                          >
                            <RotateCcw className="me-1.5 h-3.5 w-3.5" />
                            {isAr ? "استرجاع" : "Restore"}
                          </Button>

                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={isForceDeleting}
                            onClick={() =>
                              confirmForceDelete(article.id, article.title)
                            }
                          >
                            <Trash2 className="me-1.5 h-3.5 w-3.5" />
                            {isAr ? "حذف نهائي" : "Delete Forever"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {meta && meta.last_page > 1 && (
            <div className="mt-4 flex items-center justify-end gap-2 border-t pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {isAr ? "السابق" : "Previous"}
              </Button>
              <span className="text-muted-foreground text-xs">
                {meta.current_page} / {meta.last_page}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.last_page}
                onClick={() => setPage((p) => p + 1)}
              >
                {isAr ? "التالي" : "Next"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}