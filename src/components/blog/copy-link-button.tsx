"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Check, Share2 } from "lucide-react";

export function CopyLinkButton({ locale }: { locale: string }) {
  const [copied, setCopied] = useState(false);
  const isAr = locale === "ar";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(isAr ? "تم نسخ رابط المقال" : "Article link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(isAr ? "تعذر نسخ الرابط" : "Failed to copy link");
    }
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
      {copied ? (
        <Check className="me-1.5 h-4 w-4 text-green-600" />
      ) : (
        <Share2 className="me-1.5 h-4 w-4" />
      )}
      {isAr ? "مشاركة" : "Share"}
    </Button>
  );
}