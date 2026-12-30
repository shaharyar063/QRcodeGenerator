import { Link } from "wouter";
import { blogPosts } from "@/data/blog-posts";
import { useSEO } from "@/hooks/useSEO";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatPostDate } from "@/lib/utils";

export default function BlogListPage() {
  useSEO({
    title: "QR Code Blog — How to Scan, Create & Use QR Codes in 2025",
    description: "Guides, tutorials, and tips on QR codes: how to scan on iPhone and Android, create WiFi QR codes, static vs dynamic, business card QR codes, and more.",
    canonicalPath: "/blog",
    ogImage: "og-blog",
    keywords: "how to scan qr code, how to make a qr code, qr code blog, qr code guide, qr code tips, wifi qr code, qr code business card",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": `${SITE_NAME} Blog`,
      "url": `${SITE_ORIGIN}/blog`,
      "description": "Guides, tutorials, and tips on creating and using QR codes for business, marketing, and personal projects.",
      "blogPost": blogPosts.map(post => ({
        "@type": "BlogPosting",
        "headline": post.title,
        "url": `${SITE_ORIGIN}/blog/${post.slug}`,
        "datePublished": post.date,
        "description": post.excerpt,
        "author": {
          "@type": "Person",
          "name": post.author
        }
      }))
    }
  });

  return (
    <>
      <PageHeader title="QR Code Guides & Tutorials" narrow>
        <p>Learn how to create, scan, and use QR codes for your business, events, and personal projects.</p>
      </PageHeader>
      <div className="container pb-16 sm:pb-20">
        <ul className="mx-auto max-w-3xl border-b">
          {blogPosts.map((post) => (
            <li key={post.slug} className="border-t">
              <Link href={`/blog/${post.slug}`} className="group block py-6">
                <h2 className="text-xl font-bold group-hover:underline sm:text-2xl">{post.title}</h2>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{post.excerpt}</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.author}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
