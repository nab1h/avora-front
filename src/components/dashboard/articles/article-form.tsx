"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RichTextEditor } from "./rich-text-editor";
import {
  useCreateArticleMutation,
  useGetCategoriesListQuery,
  useUpdateArticleMutation,
  type AdminArticle,
} from "@/lib/services/articles-api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { ArrowRight, ImagePlus, Trash2, X } from "lucide-react";
import { getPublicAssetUrl } from "@/lib/services/public-assets";

type Props = {
  locale: string;
  initialData?: AdminArticle;
  defaultTranslationId?: string | null;
  defaultLocale?: "ar" | "en";
  defaultCategoryId?: string | null;
};

export function ArticleForm({
  locale,
  initialData,
  defaultTranslationId = null,
  defaultLocale = "ar",
  defaultCategoryId = "",
}: Props) {
  const router = useRouter();
  const isEdit = Boolean(initialData);
  const isAr = locale === "ar";

  const { data: categoriesRes } = useGetCategoriesListQuery();
  const categories = categoriesRes?.data ?? [];

  const [createArticle, { isLoading: isCreating }] = useCreateArticleMutation();
  const [updateArticle, { isLoading: isUpdating }] = useUpdateArticleMutation();
  const isSubmitting = isCreating || isUpdating;

  // حقول الفورم
  const [articleLocale, setArticleLocale] = useState<"ar" | "en">(
    initialData?.locale ?? defaultLocale
  );
  const [categoryId, setCategoryId] = useState<string>(
    initialData?.category?.id
      ? String(initialData.category.id)
      : defaultCategoryId ?? ""
  );
  const [translationId] = useState<string | null>(
    initialData?.translation?.id
      ? String(initialData.translation.id)
      : defaultTranslationId
  );
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [status, setStatus] = useState<"draft" | "published" | "scheduled">(
    initialData?.status ?? "draft"
  );
  const [publishedAt, setPublishedAt] = useState(
    initialData?.published_at
      ? initialData.published_at.slice(0, 16)
      : ""
  );
  const [isFeatured, setIsFeatured] = useState(
    initialData?.is_featured ?? false
  );
  const [ctaText, setCtaText] = useState(initialData?.cta?.text ?? "");
  const [ctaUrl, setCtaUrl] = useState(initialData?.cta?.url ?? "");
  const [metaTitle, setMetaTitle] = useState(
    initialData?.seo?.meta_title ?? ""
  );
  const [metaDescription, setMetaDescription] = useState(
    initialData?.seo?.meta_description ?? ""
  );

  // التاجات
  const [tags, setTags] = useState<string[]>(
    initialData?.tags?.map((t) => t.name) ?? []
  );
  const [tagInput, setTagInput] = useState("");

  // الصورة
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    getPublicAssetUrl(initialData?.featured_image)
  );
  const [removeImage, setRemoveImage] = useState(false);

  // أخطاء Validation من Laravel
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setRemoveImage(false);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(true);
  };

  const addTag = () => {
    const clean = tagInput.trim();
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
    }
    setTagInput("");
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const payload = {
      category_id: categoryId,
      locale: articleLocale,
      translation_id: translationId,
      title,
      slug: slug.trim() || undefined,
      excerpt: excerpt.trim() || undefined,
      content,
      featured_image: imageFile,
      remove_image: removeImage,
      status,
      published_at: status === "scheduled" ? publishedAt : undefined,
      is_featured: isFeatured,
      cta_text: ctaText.trim() || undefined,
      cta_url: ctaUrl.trim() || undefined,
      meta_title: metaTitle.trim() || undefined,
      meta_description: metaDescription.trim() || undefined,
      tags,
    };

    try {
      if (isEdit && initialData) {
        await updateArticle({ id: initialData.id, data: payload }).unwrap();
        toast.success(
          isAr ? "تم تحديث المقال بنجاح" : "Article updated successfully"
        );
      } else {
        await createArticle(payload).unwrap();
        toast.success(
          isAr ? "تم إضافة المقال بنجاح" : "Article created successfully"
        );
      }

      router.push(`/${locale}/dashboard/articles`);
    } catch (err: any) {
      if (err?.status === 422 && err?.data?.errors) {
        setErrors(err.data.errors);
        toast.error(
          isAr
            ? "يرجى مراجعة الحقول المطلوبة"
            : "Please fix the validation errors"
        );
      } else {
        toast.error(
          err?.data?.message ||
          (isAr ? "حدث خطأ أثناء الحفظ" : "Failed to save article")
        );
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push(`/${locale}/dashboard/articles`)}
        >
          <ArrowRight className="me-2 h-4 w-4" />
          {isAr ? "العودة للمقالات" : "Back to Articles"}
        </Button>

        {translationId && !isEdit && (
          <span className="bg-primary/10 text-primary rounded-md px-3 py-1 text-xs font-medium">
            {isAr
              ? `إضافة ترجمة للمقال رقم #${translationId}`
              : `Adding translation for Article #${translationId}`}
          </span>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* العمود الرئيسي: المحتوى والـ SEO */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                {isAr ? "محتوى المقال" : "Article Content"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">
                  {isAr ? "عنوان المقال *" : "Title *"}
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  dir={articleLocale === "ar" ? "rtl" : "ltr"}
                  required
                />
                {errors.title && (
                  <p className="text-destructive text-xs">{errors.title[0]}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">
                  {isAr
                    ? "الرابط المخصص (Slug - اختياري)"
                    : "Custom Slug (Optional)"}
                </Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder={
                    isAr
                      ? "يُنشأ تلقائياً من العنوان إذا تُرك فارغاً"
                      : "Auto-generated from title if left empty"
                  }
                />
                {errors.slug && (
                  <p className="text-destructive text-xs">{errors.slug[0]}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">
                  {isAr ? "مقتطف قصير (Excerpt)" : "Short Excerpt"}
                </Label>
                <textarea
                  id="excerpt"
                  rows={3}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  dir={articleLocale === "ar" ? "rtl" : "ltr"}
                  className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                />
              </div>

              <div className="space-y-2">
                <Label>{isAr ? "محتوى المقال *" : "Content *"}</Label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  defaultDir={articleLocale === "ar" ? "rtl" : "ltr"}
                  placeholder={
                    articleLocale === "ar"
                      ? "ابدأ بكتابة المقال وتنسيق العناوين والصور..."
                      : "Start writing your article..."
                  }
                />
                {errors.content && (
                  <p className="text-destructive text-xs">{errors.content[0]}</p>
                )}
              </div>
            </CardContent>
          </Card>


          <Card>
            <CardHeader>
              <CardTitle>
                {isAr
                  ? "تحسين محركات البحث (SEO) وزر الإجراء (CTA)"
                  : "SEO & Call to Action"}
              </CardTitle>
              <CardDescription>
                {isAr
                  ? "تُستخدم تلقائياً من العنوان والمقتطف إذا تُركت فارغة"
                  : "Falls back to article title and excerpt if left empty"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cta_text">
                    {isAr ? "نص زر الإجراء (CTA Text)" : "CTA Text"}
                  </Label>
                  <Input
                    id="cta_text"
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                    placeholder={
                      isAr ? "اطلب استشارة مجانية" : "Get a free quote"
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cta_url">
                    {isAr ? "رابط زر الإجراء (CTA URL)" : "CTA URL"}
                  </Label>
                  <Input
                    id="cta_url"
                    type="url"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="meta_title">Meta Title</Label>
                  <span className="text-muted-foreground text-xs">
                    {metaTitle.length}/70
                  </span>
                </div>
                <Input
                  id="meta_title"
                  maxLength={70}
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label htmlFor="meta_description">Meta Description</Label>
                  <span className="text-muted-foreground text-xs">
                    {metaDescription.length}/160
                  </span>
                </div>
                <textarea
                  id="meta_description"
                  rows={2}
                  maxLength={160}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* العمود الجانبي: النشر، اللغة، القسم، الصورة */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {isAr ? "إعدادات النشر" : "Publish Settings"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="locale">
                  {isAr ? "لغة المقال *" : "Article Language *"}
                </Label>
                <select
                  id="locale"
                  value={articleLocale}
                  onChange={(e) =>
                    setArticleLocale(e.target.value as "ar" | "en")
                  }
                  disabled={Boolean(translationId && !isEdit)}
                  className="border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm"
                >
                  <option value="ar">العربية (AR)</option>
                  <option value="en">English (EN)</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category_id">
                  {isAr ? "القسم *" : "Category *"}
                </Label>
                <select
                  id="category_id"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  className="border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm"
                >
                  <option value="">
                    {isAr ? "-- اختر القسم --" : "-- Select Category --"}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category_id && (
                  <p className="text-destructive text-xs">
                    {errors.category_id[0]}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">
                  {isAr ? "حالة النشر *" : "Status *"}
                </Label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) =>
                    setStatus(
                      e.target.value as "draft" | "published" | "scheduled"
                    )
                  }
                  className="border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm"
                >
                  <option value="draft">{isAr ? "مسودة (Draft)" : "Draft"}</option>
                  <option value="published">
                    {isAr ? "منشور (Published)" : "Published"}
                  </option>
                  <option value="scheduled">
                    {isAr ? "مجدول (Scheduled)" : "Scheduled"}
                  </option>
                </select>
              </div>

              {status === "scheduled" && (
                <div className="space-y-2">
                  <Label htmlFor="published_at">
                    {isAr ? "تاريخ ووقت النشر *" : "Publish Date & Time *"}
                  </Label>
                  <Input
                    id="published_at"
                    type="datetime-local"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                    required
                  />
                  {errors.published_at && (
                    <p className="text-destructive text-xs">
                      {errors.published_at[0]}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <Checkbox
                  id="is_featured"
                  checked={isFeatured}
                  onCheckedChange={(checked) => setIsFeatured(Boolean(checked))}
                />
                <Label htmlFor="is_featured" className="cursor-pointer">
                  {isAr ? "تثبيت كمقال مميز (Featured)" : "Featured Article"}
                </Label>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner className="me-2" />
                    {isAr ? "جاري الحفظ..." : "Saving..."}
                  </>
                ) : isEdit ? (
                  isAr ? (
                    "حفظ التعديلات"
                  ) : (
                    "Update Article"
                  )
                ) : isAr ? (
                  "نشر / حفظ المقال"
                ) : (
                  "Save Article"
                )}
              </Button>
            </CardContent>
          </Card>

          {/* الصورة البارزة */}
          <Card>
            <CardHeader>
              <CardTitle>
                {isAr ? "صورة الغلاف" : "Featured Image"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {imagePreview ? (
                <div className="relative overflow-hidden rounded-lg border">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="aspect-video w-full object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    onClick={handleRemoveImage}
                    className="absolute top-2 end-2 h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label className="hover:bg-muted/50 flex aspect-video cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed text-sm">
                  <ImagePlus className="text-muted-foreground mb-2 h-6 w-6" />
                  <span className="text-muted-foreground">
                    {isAr ? "اختر صورة (JPG, PNG, WebP)" : "Choose an image"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
              {errors.featured_image && (
                <p className="text-destructive text-xs">
                  {errors.featured_image[0]}
                </p>
              )}
            </CardContent>
          </Card>

          {/* التاجات */}
          <Card>
            <CardHeader>
              <CardTitle>{isAr ? "الوسوم (Tags)" : "Tags"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder={isAr ? "اكتب واضغط Enter" : "Type & press Enter"}
                />
                <Button type="button" variant="secondary" onClick={addTag}>
                  +
                </Button>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-secondary text-secondary-foreground inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => setTags(tags.filter((t) => t !== tag))}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}