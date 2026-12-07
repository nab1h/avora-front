"use client";

import { useEffect, useRef } from "react";
import { Extension } from "@tiptap/core";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { toast } from "sonner";
import { useUploadArticleImageMutation } from "@/lib/services/articles-api";
import {
  getPublicAssetUrl,
  normalizePublicAssetUrlsInHtml,
} from "@/lib/services/public-assets";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  AlignLeft,
  AlignRight,
  Bold,
  Globe,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Quote,
  Redo,
  Underline as UnderlineIcon,
  Undo,
} from "lucide-react";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    textDirection: {
      setTextDirection: (direction: "auto" | "rtl" | "ltr") => ReturnType;
    };
  }
}

const TextDirection = Extension.create({
  name: "textDirection",

  addGlobalAttributes() {
    return [
      {
        types: ["heading", "paragraph", "bulletList", "orderedList", "blockquote"],
        attributes: {
          dir: {
            default: null,
            parseHTML: (element) => element.getAttribute("dir"),
            renderHTML: (attributes) => {
              if (!attributes.dir) return {};
              return { dir: attributes.dir };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setTextDirection:
        (direction: "auto" | "rtl" | "ltr") =>
        ({ commands }) => {
          const types = [
            "heading",
            "paragraph",
            "bulletList",
            "orderedList",
            "blockquote",
          ];
          return types.some((type) =>
            commands.updateAttributes(type, { dir: direction })
          );
        },
    };
  },
});

type Props = {
  value: string;
  onChange: (html: string) => void;
  defaultDir?: "rtl" | "ltr";
  placeholder?: string;
};

export function RichTextEditor({
  value,
  onChange,
  defaultDir = "rtl",
  placeholder = "اكتب محتوى المقال هنا...",
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadImage, { isLoading: isUploading }] =
    useUploadArticleImageMutation();

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Underline,
      TextDirection,
      Placeholder.configure({ placeholder }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
          class: "text-primary underline underline-offset-4",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "my-4 max-h-[460px] w-auto rounded-lg object-cover",
        },
      }),
    ],
    content: normalizePublicAssetUrlsInHtml(value),
    editorProps: {
      attributes: {
        dir: defaultDir,
        class:
          "prose prose-neutral dark:prose-invert max-w-none min-h-[360px] p-4 focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.isEmpty ? "" : editor.getHTML();
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.view.dom.setAttribute("dir", defaultDir);
  }, [editor, defaultDir]);

  useEffect(() => {
    if (!editor) return;
    if (!editor.isFocused && value !== editor.getHTML()) {
      editor.commands.setContent(normalizePublicAssetUrlsInHtml(value || ""));
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="bg-muted/30 flex min-h-[400px] items-center justify-center rounded-md border">
        <Spinner />
      </div>
    );
  }

  const handleSetLink = () => {
    const previousUrl = editor.getAttributes("link").href ?? "";
    const url = window.prompt("أدخل الرابط (URL):", previousUrl);
    if (url === null) return;

    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const altText =
      window.prompt("وصف الصورة (Alt Text - مفيد للـ SEO):", file.name) ||
      file.name;

    try {
      const res = await uploadImage(file).unwrap();
      const imageUrl = getPublicAssetUrl(res.url);
      if (!imageUrl) throw new Error("Image upload returned an empty URL");
      editor.chain().focus().setImage({ src: imageUrl, alt: altText }).run();
      toast.success("تم رفع وإدراج الصورة بنجاح");
    } catch {
      toast.error("فشل رفع الصورة، تأكد أن الحجم أقل من 2MB");
    } finally {
      e.target.value = "";
    }
  };

  const handleImageByUrl = () => {
    const url = window.prompt("أدخل رابط الصورة المباشر (Image URL):");
    if (!url || !url.trim()) return;

    const altText = window.prompt("وصف الصورة (Alt Text):", "") || "";
    editor
      .chain()
      .focus()
      .setImage({ src: getPublicAssetUrl(url.trim()) ?? url.trim(), alt: altText })
      .run();
  };

  return (
    <div className="border-input bg-background overflow-hidden rounded-md border">
      {/* شريط الأدوات */}
      <div className="bg-muted/40 flex flex-wrap items-center gap-1 border-b p-2">
        <Button
          type="button"
          variant={
            editor.isActive("heading", { level: 2 }) ? "secondary" : "ghost"
          }
          size="icon"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          title="عنوان رئيسي H2"
        >
          <Heading2 className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={
            editor.isActive("heading", { level: 3 }) ? "secondary" : "ghost"
          }
          size="icon"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          title="عنوان فرعي H3"
        >
          <Heading3 className="h-4 w-4" />
        </Button>

        <div className="bg-border mx-1 h-5 w-px" />

        <Button
          type="button"
          variant={editor.isActive("bold") ? "secondary" : "ghost"}
          size="icon"
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="عريض Bold"
        >
          <Bold className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("italic") ? "secondary" : "ghost"}
          size="icon"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="مائل Italic"
        >
          <Italic className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("underline") ? "secondary" : "ghost"}
          size="icon"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="تسطير Underline"
        >
          <UnderlineIcon className="h-4 w-4" />
        </Button>

        <div className="bg-border mx-1 h-5 w-px" />

        <Button
          type="button"
          variant={editor.isActive("bulletList") ? "secondary" : "ghost"}
          size="icon"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="قائمة نقطية"
        >
          <List className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("orderedList") ? "secondary" : "ghost"}
          size="icon"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="قائمة رقمية"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("blockquote") ? "secondary" : "ghost"}
          size="icon"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="اقتباس"
        >
          <Quote className="h-4 w-4" />
        </Button>

        <div className="bg-border mx-1 h-5 w-px" />

        {/* الروابط */}
        <Button
          type="button"
          variant={editor.isActive("link") ? "secondary" : "ghost"}
          size="icon"
          onClick={handleSetLink}
          title="إضافة رابط"
        >
          <Link2 className="h-4 w-4" />
        </Button>

        {editor.isActive("link") && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => editor.chain().focus().unsetLink().run()}
            title="حذف الرابط"
          >
            <Link2Off className="h-4 w-4" />
          </Button>
        )}

        {/* رفع صورة من الجهاز */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          title="رفع صورة من الجهاز"
        >
          {isUploading ? <Spinner /> : <ImagePlus className="h-4 w-4" />}
        </Button>

        {/* إضافة صورة برابط */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleImageByUrl}
          title="إدراج صورة برابط URL"
        >
          <Globe className="h-4 w-4" />
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageUpload}
          className="hidden"
        />

        <div className="bg-border mx-1 h-5 w-px" />

        {/* اتجاه الفقرة RTL / LTR */}
        <Button
          type="button"
          variant={editor.isActive({ dir: "rtl" }) ? "secondary" : "ghost"}
          size="icon"
          onClick={() => editor.chain().focus().setTextDirection("rtl").run()}
          title="اتجاه عربي (RTL)"
        >
          <AlignRight className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive({ dir: "ltr" }) ? "secondary" : "ghost"}
          size="icon"
          onClick={() => editor.chain().focus().setTextDirection("ltr").run()}
          title="اتجاه إنجليزي (LTR)"
        >
          <AlignLeft className="h-4 w-4" />
        </Button>

        <div className="bg-border mx-1 h-5 w-px" />

        {/* تراجع وإعادة */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
          title="تراجع"
        >
          <Undo className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
          title="إعادة"
        >
          <Redo className="h-4 w-4" />
        </Button>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}