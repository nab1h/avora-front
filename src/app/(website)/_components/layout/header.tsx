"use client";

import Link from "next/link";
import { Menu } from "lucide-react";

import Logo from "@/assets/svg/logo";
import ModeToggle from "@/components/layout/ModeToggle";
import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";

type HeaderProps = {
	siteName: string;
	siteLogo: string | null;
};

export default function Header({ siteName, siteLogo }: HeaderProps) {
	const links = [
		{ label: "الرئيسية", href: "/" },
		{ label: "الخدمات", href: "/services"},
		{ label: "من نحن", href: "/about" },
		{ label: "المقالات", href: "/blog" },
		{ label: "اتصل بنا", href: "/contact" },
	];

	return (
		<header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
			<div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
				<Link href="/" className="flex items-center gap-2 font-bold">
					{siteLogo ? <img src={siteLogo} alt={siteName} className="size-8 object-contain" /> : <Logo className="size-8" />}
					<span>{siteName}</span>
				</Link>

				<nav className="hidden items-center gap-1 text-sm md:flex">
					{links.map((link) => (
						<Link
							key={link.label}
							href={link.href}
							className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
						>
							{link.label}
						</Link>
					))}
				</nav>

				<div className="hidden items-center gap-2 md:flex">
					<ModeToggle />
					<Link
						href="/auth/login"
						className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
					>
						{"تسجيل الدخول"}
					</Link>
					<Link
						href={`/auth/register`}
						className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground transition-opacity hover:opacity-90"
					>
						ابدأ الآن
					</Link>
				</div>

				<div className="flex items-center gap-1 md:hidden">
					<ModeToggle />
					<Sheet>
						<SheetTrigger
							render={
								<Button variant="outline" size="icon" 								aria-label="فتح القائمة" />
							}
						>
							<Menu className="size-5" />
						</SheetTrigger>
						<SheetContent>
							<SheetHeader>
								<SheetTitle className="flex items-center gap-2">
									{siteLogo ? <img src={siteLogo} alt={siteName} className="size-7 object-contain" /> : <Logo className="size-7" />}
									{siteName}
								</SheetTitle>
							</SheetHeader>
							<nav className="flex flex-col gap-1 px-4">
								{links.map((link) => (
									<Link
										key={link.label}
										href={link.href}
										className="rounded-md px-3 py-3 text-sm transition-colors hover:bg-muted"
									>
										{link.label}
									</Link>
								))}
							</nav>
							<div className="mt-auto flex flex-col gap-3 border-t p-4">
								<div className="flex items-center justify-between">
									<span className="text-sm text-muted-foreground">
										اللغة
									</span>
								</div>
								<Link
									href="/auth/login"
									className="rounded-md border px-3 py-2 text-center text-sm transition-colors hover:bg-muted"
								>
									تسجيل الدخول
								</Link>
								<Link
									href="/auth/register"
									className="rounded-md bg-primary px-3 py-2 text-center text-sm text-primary-foreground transition-opacity hover:opacity-90"
								>
									ابدأ الآن
								</Link>
							</div>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</header>
	);
}