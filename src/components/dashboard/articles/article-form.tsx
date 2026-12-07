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
  type ArticleFormPayload,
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
import { ArrowLeft, ImagePlus, Trash2, X } from "lucide-react";
import { getPublicAssetUrl } from "@/lib/services/public-assets";

type Props = {
  initialData?: AdminArticle;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidationErrors(
  value: unknown
): value is Record<string, string[]> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (messages) =>
        Array.isArray(messages) &&
        messages.every((message) => typeof message === "string")
    )
  );
}

export function ArticleForm({
  initialData,
}: Props) {
  const router = useRouter();
  const isEdit = Boolean(initialData);

  const { data: categoriesRes } = useGetCategoriesListQuery();
  const categories = categoriesRes?.data ?? [];

  const [createArticle, { isLoading: isCreating }] = useCreateArticleMutation();
  const [updateArticle, { isLoading: isUpdating }] = useUpdateArticleMutation();
  const isSubmitting = isCreating || isUpdating;

  // Form fields
  const [categoryId, setCategoryId] = useState<string>(
    initialData?.category?.id
      ? String(initialData.category.id)
      : ""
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

  // Tags
  const [tags, setTags] = useState<string[]>(
    initialData?.tags?.map((t) => t.name) ?? []
  );
  const [tagInput, setTagInput] = useState("");

  // Featured image
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    getPublicAssetUrl(initialData?.featured_image)
  );
  const [removeImage, setRemoveImage] = useState(false);

  // Laravel validation errors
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

    const payload: ArticleFormPayload = {
      category_id: categoryId,
      locale: "en",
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
        toast.success("Article updated successfully");
      } else {
        await createArticle(payload).unwrap();
        toast.success("Article created successfully");
      }

      router.push("/dashboard/articles");
    } catch (error: unknown) {
      const errorRecord = isRecord(error) ? error : {};
      const errorData = isRecord(errorRecord.data) ? errorRecord.data : {};

      if (errorRecord.status === 422 && isValidationErrors(errorData.errors)) {
        setErrors(errorData.errors);
        toast.error("Please review the required fields");
      } else {
        toast.error(
          typeof errorData.message === "string"
            ? errorData.message
            : "An error occurred while saving the article"
        );
      }
    }
  };

  return (
    <form dir="ltr" onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push("/dashboard/articles")}
        >
          <ArrowLeft className="me-2 h-4 w-4" />
          Back to Articles
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column: content and SEO */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                Article Content
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">
                  Article Title *
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  dir="ltr"
                  required
                />
                {errors.title && (
                  <p className="text-destructive text-xs">{errors.title[0]}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">
                  Custom URL slug (optional)
                </Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="Generated from the title if left blank"
                />
                {errors.slug && (
                  <p className="text-destructive text-xs">{errors.slug[0]}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">
                  Short Excerpt
                </Label>
                <textarea
                  id="excerpt"
                  rows={3}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  dir="ltr"
                  className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                />
              </div>

              <div className="space-y-2">
                <Label>Article Content *</Label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  defaultDir="ltr"
                  placeholder="Start writing your article and add headings and images..."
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
                Search Engine Optimization and Call to Action
              </CardTitle>
              <CardDescription>
                Automatically uses the title and excerpt when left blank
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cta_text">
                    Call-to-action text
                  </Label>
                  <Input
                    id="cta_text"
                    value={ctaText}
                    onChange={(e) => setCtaText(e.target.value)}
                    placeholder="Request a free consultation"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cta_url">
                    Call-to-action URL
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
                  <Label htmlFor="meta_title">Search Result Title</Label>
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
                  <Label htmlFor="meta_description">Search Result Description</Label>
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

        {/* Sidebar: publishing, category, image */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                Publishing Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category_id">
                  Category *
                </Label>
                <select
                  id="category_id"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  className="border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm"
                >
                  <option value="">
                    -- Select a category --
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
                  Publishing Status *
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
                  <option value="draft">Draft</option>
                  <option value="published">
                    Published
                  </option>
                  <option value="scheduled">
                    Scheduled
                  </option>
                </select>
              </div>

              {status === "scheduled" && (
                <div className="space-y-2">
                  <Label htmlFor="published_at">
                    Publication date and time *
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
                  Feature this article
                </Label>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner className="me-2" />
                    Saving...
                  </>
                ) : isEdit ? (
                  "Save changes"
                ) : (
                  "Publish / Save article"
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Featured image */}
          <Card>
            <CardHeader>
              <CardTitle>
                Cover Image
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {imagePreview ? (
                <div className="relative overflow-hidden rounded-lg border">
                  <img
                    src={imagePreview}
                    alt="Image preview"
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
                    Choose an image (JPG, PNG, WebP)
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

          {/* Tags */}
          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Type a tag and press Enter"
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