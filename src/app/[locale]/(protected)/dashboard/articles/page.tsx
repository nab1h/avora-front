"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
    Languages,
    Pencil,
    Plus,
    Search,
    Trash2,
} from "lucide-react";
import { getPublicAssetUrl } from "@/lib/services/public-assets";

export default function DashboardArticlesPage() {
    const { locale } = useParams<{ locale: string }>();
    const isAr = locale === "ar";

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [filterLocale, setFilterLocale] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [filterCategory, setFilterCategory] = useState("");

    const { data: categoriesRes } = useGetCategoriesListQuery();
    const categories = categoriesRes?.data ?? [];

    const { data, isLoading, isFetching } = useGetAdminArticlesQuery({
        page,
        search: search || undefined,
        locale: filterLocale || undefined,
        status: filterStatus || undefined,
        category_id: filterCategory || undefined,
    });

    const [deleteArticle, { isLoading: isDeleting }] = useDeleteArticleMutation();

    const articles = data?.data ?? [];
    const meta = data?.meta;

    const confirmDelete = (id: number, title: string) => {
        toast.warning(
            isAr
                ? `هل تريد حذف المقال "${title}"؟`
                : `Delete the article "${title}"?`,
            {
                duration: 10000,
                action: {
                    label: isAr ? "حذف" : "Delete",
                    onClick: () => {
                        void deleteArticleNow(id);
                    },
                },
                cancel: {
                    label: isAr ? "إلغاء" : "Cancel",
                    onClick: () => {},
                },
            }
        );
    };

    const deleteArticleNow = async (id: number) => {
        try {
            await deleteArticle(id).unwrap();
            toast.success(isAr ? "تم حذف المقال" : "Article deleted");
        } catch {
            toast.error(isAr ? "فشل حذف المقال" : "Failed to delete article");
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "published":
                return <Badge>{isAr ? "منشور" : "Published"}</Badge>;
            case "scheduled":
                return <Badge variant="secondary">{isAr ? "مجدول" : "Scheduled"}</Badge>;
            default:
                return <Badge variant="outline">{isAr ? "مسودة" : "Draft"}</Badge>;
        }
    };

    return (
        <div className="space-y-6 p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">
                        {isAr ? "إدارة المقالات" : "Manage Articles"}
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        {isAr
                            ? "إضافة وتعديل المقالات وربط النسخ العربية والإنجليزية"
                            : "Create, edit, and manage bilingual articles"}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Link
                        href={`/${locale}/dashboard/articles/trash`}
                        className={buttonVariants({ variant: "outline" })}
                    >
                        <Trash2 className="me-2 h-4 w-4" />
                        {isAr ? "سلة المحذوفات" : "Trash"}
                    </Link>

                    <Link
                        href={`/${locale}/dashboard/articles/create`}
                        className={buttonVariants()}
                    >
                        <Plus className="me-2 h-4 w-4" />
                        {isAr ? "مقال جديد" : "New Article"}
                    </Link>
                </div>
            </div>

            {/* شريط الفلاتر */}
            <Card>
                <CardContent className="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="relative">
                        <Search className="text-muted-foreground absolute top-3 start-3 h-4 w-4" />
                        <Input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder={isAr ? "بحث بالعنوان..." : "Search by title..."}
                            className="ps-9"
                        />
                    </div>

                    <select
                        value={filterLocale}
                        onChange={(e) => {
                            setFilterLocale(e.target.value);
                            setPage(1);
                        }}
                        className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                    >
                        <option value="">{isAr ? "كل اللغات" : "All Languages"}</option>
                        <option value="ar">العربية (AR)</option>
                        <option value="en">English (EN)</option>
                    </select>

                    <select
                        value={filterStatus}
                        onChange={(e) => {
                            setFilterStatus(e.target.value);
                            setPage(1);
                        }}
                        className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                    >
                        <option value="">{isAr ? "كل الحالات" : "All Statuses"}</option>
                        <option value="published">{isAr ? "منشور" : "Published"}</option>
                        <option value="draft">{isAr ? "مسودة" : "Draft"}</option>
                        <option value="scheduled">{isAr ? "مجدول" : "Scheduled"}</option>
                    </select>

                    <select
                        value={filterCategory}
                        onChange={(e) => {
                            setFilterCategory(e.target.value);
                            setPage(1);
                        }}
                        className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                    >
                        <option value="">{isAr ? "كل الأقسام" : "All Categories"}</option>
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
                        {isAr ? "قائمة المقالات" : "Articles List"}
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
                            {isAr ? "لا توجد مقالات حالياً" : "No articles found"}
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
                                            {isAr ? "الحالة" : "Status"}
                                        </th>
                                        <th className="px-3 pb-3 text-start font-medium">
                                            {isAr ? "الترجمة" : "Translation"}
                                        </th>
                                        <th className="px-3 pb-3 text-start font-medium">
                                            {isAr ? "المشاهدات" : "Views"}
                                        </th>
                                        <th className="px-3 pb-3 text-end font-medium">
                                            {isAr ? "إجراءات" : "Actions"}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {articles.map((article) => {
                                        const targetLocale = article.locale === "ar" ? "en" : "ar";

                                        return (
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
                                                    <Badge variant="outline" className="uppercase">
                                                        {article.locale}
                                                    </Badge>
                                                </td>

                                                <td className="px-3 py-3.5">
                                                    {article.category?.name ?? "-"}
                                                </td>

                                                <td className="px-3 py-3.5">
                                                    {getStatusBadge(article.status)}
                                                </td>

                                                <td className="px-3 py-3.5">
                                                    {article.translation ? (
                                                        <Link
                                                            href={`/${locale}/dashboard/articles/${article.translation.id}/edit`}
                                                            className={buttonVariants({
                                                                variant: "ghost",
                                                                size: "sm",
                                                            })}
                                                        >
                                                            <Languages className="me-1.5 h-3.5 w-3.5 text-green-600" />
                                                            <span className="uppercase">
                                                                {article.translation.locale}
                                                            </span>
                                                        </Link>
                                                    ) : (
                                                        <Link
                                                            href={`/${locale}/dashboard/articles/create?translation_id=${article.id}&locale=${targetLocale}&category_id=${article.category?.id ?? ""}`}
                                                            className={buttonVariants({
                                                                variant: "outline",
                                                                size: "sm",
                                                            })}
                                                        >
                                                            <Plus className="me-1 h-3.5 w-3.5" />
                                                            {targetLocale.toUpperCase()}
                                                        </Link>
                                                    )}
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
                                                            href={`/${locale}/dashboard/articles/${article.id}/edit`}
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
                                        );
                                    })}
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