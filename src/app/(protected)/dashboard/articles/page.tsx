"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    useDeleteArticleMutation,
    useGetAdminArticlesQuery,
    useGetCategoriesListQuery,
} from "@/lib/services/articles-api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
    Eye,
    Pencil,
    Plus,
    Search,
    Trash2,
} from "lucide-react";
import { getPublicAssetUrl } from "@/lib/services/public-assets";

export default function DashboardArticlesPage() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [filterCategory, setFilterCategory] = useState("");

    const { data: categoriesRes } = useGetCategoriesListQuery();
    const categories = categoriesRes?.data ?? [];

    const { data, isLoading, isFetching } = useGetAdminArticlesQuery({
        page,
        search: search || undefined,
        status: filterStatus || undefined,
        category_id: filterCategory || undefined,
    });

    const [deleteArticle, { isLoading: isDeleting }] = useDeleteArticleMutation();

    const articles = data?.data ?? [];
    const meta = data?.meta;

    const confirmDelete = (id: number, title: string) => {
        toast.warning(
            `هل تريد حذف المقال "${title}"؟`,
            {
                duration: 10000,
                action: {
                    label: "حذف",
                    onClick: () => {
                        void deleteArticleNow(id);
                    },
                },
                cancel: {
                    label: "إلغاء",
                    onClick: () => {},
                },
            }
        );
    };

    const deleteArticleNow = async (id: number) => {
        try {
            await deleteArticle(id).unwrap();
            toast.success("تم حذف المقال");
        } catch {
            toast.error("فشل حذف المقال");
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "published":
                return <Badge>منشور</Badge>;
            case "scheduled":
                return <Badge variant="secondary">مجدول</Badge>;
            default:
                return <Badge variant="outline">مسودة</Badge>;
        }
    };

    return (
        <div className="space-y-6 p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">
                        إدارة المقالات
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        إضافة وتعديل المقالات وإدارتها باللغة العربية
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Link
                        href="/dashboard/articles/trash"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        <Trash2 className="me-2 h-4 w-4" />
                        سلة المحذوفات
                    </Link>

                    <Link
                        href="/dashboard/articles/create"
                        className={buttonVariants()}
                    >
                        <Plus className="me-2 h-4 w-4" />
                        مقال جديد
                    </Link>
                </div>
            </div>

            {/* شريط الفلاتر */}
            <Card>
                <CardContent className="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="relative">
                        <Search className="text-muted-foreground absolute top-3 start-3 h-4 w-4" />
                        <Input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="بحث بالعنوان..."
                            className="ps-9"
                        />
                    </div>

                    <select
                        value={filterStatus}
                        onChange={(e) => {
                            setFilterStatus(e.target.value);
                            setPage(1);
                        }}
                        className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                    >
                        <option value="">كل الحالات</option>
                        <option value="published">منشور</option>
                        <option value="draft">مسودة</option>
                        <option value="scheduled">مجدول</option>
                    </select>

                    <select
                        value={filterCategory}
                        onChange={(e) => {
                            setFilterCategory(e.target.value);
                            setPage(1);
                        }}
                        className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                    >
                        <option value="">كل الأقسام</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </CardContent>
            </Card>

            {/* جدول المقالات */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base">
                        قائمة المقالات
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
                            لا توجد مقالات حالياً
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="border-b text-start">
                                    <tr className="text-muted-foreground">
                                        <th className="px-3 pb-3 text-start font-medium">
                                            المقال
                                        </th>
                                        <th className="px-3 pb-3 text-start font-medium">
                                            القسم
                                        </th>
                                        <th className="px-3 pb-3 text-start font-medium">
                                            الحالة
                                        </th>
                                        <th className="px-3 pb-3 text-start font-medium">
                                            المشاهدات
                                        </th>
                                        <th className="px-3 pb-3 text-end font-medium">
                                            إجراءات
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
                                                                className="h-11 w-16 rounded object-cover"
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

                                                <td className="px-3 py-3.5">
                                                    {getStatusBadge(article.status)}
                                                </td>

                                                <td className="px-3 py-3.5">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Eye className="text-muted-foreground h-3.5 w-3.5" />
                                                        {article.views_count}
                                                    </span>
                                                </td>

                                                <td className="px-3 py-3.5 text-end">
                                                    <div className="inline-flex items-center gap-1">
                                                        <Link
                                                            href={`/dashboard/articles/${article.id}/edit`}
                                                            className={buttonVariants({
                                                                variant: "ghost",
                                                                size: "icon",
                                                            })}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Link>

                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            disabled={isDeleting}
                                                            onClick={() =>
                                                                confirmDelete(article.id, article.title)
                                                            }
                                                        >
                                                            <Trash2 className="text-destructive h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {meta && meta.last_page > 1 && (
                        <div className="mt-4 flex items-center justify-end gap-2 border-t pt-4">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                            >
                                السابق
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
                                التالي
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}