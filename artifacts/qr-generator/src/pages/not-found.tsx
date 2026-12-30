import { Link } from "wouter";
import { useSEO } from "@/hooks/useSEO";
import { PageHeader } from "@/components/layout/PageHeader";
import { SITE_NAME } from "@/lib/site";

export default function NotFound() {
  useSEO({
    title: `Page Not Found | ${SITE_NAME}`,
    description: "This page does not exist. Return to the free QR code generator to create URL, WiFi, vCard, and other QR codes.",
    canonicalPath: "/404",
    ogImage: "og-404",
  });

  return (
    <PageHeader title="Page not found" narrow>
      <p>The page you are looking for does not exist or may have been moved.</p>
      <Link href="/" className="btn btn-primary mt-6">
        Create a QR code
      </Link>
    </PageHeader>
  );
}
