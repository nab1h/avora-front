import Footer from "./_components/layout/footer";
import Header from "./_components/layout/header";
import FloatingContactButtons from "./_components/layout/floating-contact-buttons";
<<<<<<< HEAD

=======
import SiteScriptsLoader from "./_components/site-scripts-loader";
>>>>>>> b4e0b07 (done scripts)
import {
	getPublicAssetUrl,
	getPublicSettings,
	getPublicSocialLinks,
} from "@/lib/services/public-settings";
import { getPublicSiteScripts } from "@/lib/services/public-site-scripts";

import AnalyticsTracker from "./_components/analytics-tracker";
import { getPublicSiteScripts } from "@/lib/services/public-site-scripts";
import SiteScriptsLoader from "./_components/site-scripts-loader";

type WebsiteLayoutProps = {
	children: React.ReactNode;
	params: Promise<{ locale: string }>;
};

export default async function WebsiteLayout({
	children,
	params,
}: WebsiteLayoutProps) {
<<<<<<< HEAD:src/app/[locale]/(website)/layout.tsx
	const { locale } = await params;
<<<<<<< HEAD

	const [settings, socialLinks, siteScripts] = await Promise.all([
=======
	const [settings, socialLinks] = await Promise.all([
=======
	const [settings, socialLinks, siteScripts] = await Promise.all([
>>>>>>> 7660d52 (done scripts):src/app/(website)/layout.tsx
>>>>>>> b4e0b07 (done scripts)
		getPublicSettings(),
		getPublicSocialLinks(),
		getPublicSiteScripts(),
	]);

	const siteName = settings?.data.general?.site_name || "AVORA";
	const siteLogo = getPublicAssetUrl(settings?.data.branding?.site_logo);

	return (
		<div className="flex min-h-screen flex-col bg-background">
<<<<<<< HEAD
			<AnalyticsTracker />
			<SiteScriptsLoader scripts={siteScripts} placement="head" />

			<Header siteName={siteName} siteLogo={siteLogo} />

			<SiteScriptsLoader scripts={siteScripts} placement="body_start" />
=======
<<<<<<< HEAD:src/app/[locale]/(website)/layout.tsx
			<Header locale={locale} siteName={siteName} siteLogo={siteLogo} />
=======
			<SiteScriptsLoader scripts={siteScripts} placement="head" />
			<Header siteName={siteName} siteLogo={siteLogo} />
			<SiteScriptsLoader scripts={siteScripts} placement="body_start" />
>>>>>>> 7660d52 (done scripts):src/app/(website)/layout.tsx
>>>>>>> b4e0b07 (done scripts)

			<main className="flex-1">{children}</main>
			<SiteScriptsLoader scripts={siteScripts} placement="body_end" />

			<SiteScriptsLoader scripts={siteScripts} placement="body_end" />

			<Footer
				locale={locale}
				settings={settings?.data ?? null}
				siteLogo={siteLogo}
				socialLinks={socialLinks}
			/>

			<FloatingContactButtons
				phone={settings?.data.contact?.contact_phone}
				whatsapp={settings?.data.contact?.contact_whatsapp}
			/>
		</div>
	);
}