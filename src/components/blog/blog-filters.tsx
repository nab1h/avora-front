"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { BlogCategory } from "@/types/blog";

type Props = {
  locale: string;
  categories: BlogCategory[];
};

export function BlogFilters({ locale, categories }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAr = locale === "ar";

  const activeCategory = searchParams.get("category") ?? "";
  const activeTag = searchParams.get("tag") ?? "";
  const activeSearch = searchParams.get("search") ?? "";
  const [searchValue, setSearchValue] = useState(
    activeSearch
  );

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");

    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    const query = params.toString();
    router.push(`/${locale}/blog${query ? `?${query}` : ""}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchValue.trim() || null });
  };

  return (
    <div className="space-y-5 rounded-2xl border border-border/70 bg-card/80 p-4 shadow-sm sm:p-5">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute start-3.5 top-1/2 size-4 -translate-y-1/2" />
          <Input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder={isAr ? "ابحث في المقالات..." : "Search articles..."}
            aria-label={isAr ? "ابحث في المقالات" : "Search articles"}
            className="h-12 rounded-xl bg-background ps-10 pe-10"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => {
                setSearchValue("");
                updateParams({ search: null });
              }}
              className="text-muted-foreground hover:text-foreground absolute inset-y-0 end-3 flex items-center"
              aria-label={isAr ? "مسح البحث" : "Clear search"}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button type="submit" className="h-12 rounded-xl px-5" aria-label={isAr ? "بحث" : "Search"}>
          <Search className="size-4" />
          <span className="hidden sm:inline">{isAr ? "ابحث" : "Search"}</span>
        </Button>
      </form>

      <div className="flex flex-col gap-3">
        <div className="text-muted-foreground flex items-center gap-2 text-xs font-semibold">
          <SlidersHorizontal className="size-3.5" />
          {isAr ? "تصفّح حسب التصنيف" : "Browse by category"}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={!activeCategory ? "default" : "outline"}
            size="sm"
            className="rounded-full"
            onClick={() => updateParams({ category: null })}
          >
            {isAr ? "الكل" : "All"}
          </Button>

          {categories.map((cat) => (
            <Button
              key={cat.id}
              type="button"
              variant={activeCategory === cat.slug ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() =>
                updateParams({
                  category: activeCategory === cat.slug ? null : cat.slug,
                })
              }
            >
              {cat.name}
              {typeof cat.articles_count === "number" && (
                <span className="ms-1.5 text-xs opacity-75">
                  ({cat.articles_count})
                </span>
              )}
            </Button>
          ))}

          {activeTag && (
            <Badge variant="secondary" className="gap-1.5 rounded-full py-1.5 ps-3">
              #{activeTag}
              <button
                type="button"
                onClick={() => updateParams({ tag: null })}
                aria-label={isAr ? "إزالة الوسم" : "Remove tag"}
                className="rounded-full p-0.5 hover:bg-background/70"
              >
                <X className="size-3" />
              </button>
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}