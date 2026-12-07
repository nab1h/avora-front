"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  useForceDeleteArticleMutation,
  useGetTrashedArticlesQuery,
  useRestoreArticleMutation,
} from "@/lib/services/articles-api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ArrowLeft, RotateCcw, Search, Trash2 } from "lucide-react";
import { getPublicAssetUrl } from "@/lib/services/public-assets";

export default function TrashedArticlesPage() {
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
      toast.success("Article restored successfully");
    } catch {
      toast.error("Failed to restore article");
    }
  };

  const confirmForceDelete = (id: number, title: string) => {
    toast.warning(
      `"${title}" and its image will be permanently deleted and cannot be recovered.`,
      {
        duration: 10000,
        action: {
          label: "Delete permanently",
          onClick: () => {
            void forceDeleteArticleNow(id);
          },
        },
        cancel: {
          label: "Cancel",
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
      toast.success("Article permanently deleted");
    } catch {
      toast.error("Failed to delete permanently");
    }
  };

  return (
    <div dir="ltr" className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Trashed Articles
          </h1>
          <p className="text-muted-foreground text-sm">
            Restore deleted articles or permanently remove them
          </p>
        </div>

        <Link
          href="/dashboard/articles"
          className={buttonVariants({ variant: "outline" })}
        >
          <ArrowLeft className="me-2 h-4 w-4" />
          Back to Articles
        </Link>
      </div>

      {/* Search */}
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
              placeholder="Search trashed articles..."
              className="ps-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Trashed articles table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">
            Deleted Articles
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
              Trash is empty
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b text-start">
                  <tr className="text-muted-foreground">
                    <th className="px-3 pb-3 text-start font-medium">
                      Article
                    </th>
                    <th className="px-3 pb-3 text-start font-medium">
                      Category
                    </th>
                    <th className="px-3 pb-3 text-start font-medium">
                      Deleted At
                    </th>
                    <th className="px-3 pb-3 text-end font-medium">
                      Actions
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
                        {article.category?.name ?? "-"}
                      </td>

                      <td className="text-muted-foreground px-3 py-3.5 text-xs">
                        {article.deleted_at
                          ? new Date(article.deleted_at).toLocaleDateString(
                              "en-US",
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
                            Restore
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
                            Delete forever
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
                Previous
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
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}