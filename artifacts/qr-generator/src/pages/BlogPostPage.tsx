import { useRoute } from "wouter";
import { Link } from "wouter";
import { blogPosts } from "@/data/blog-posts";
import { useSEO } from "@/hooks/useSEO";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";
import { CreateCta } from "@/components/layout/CreateCta";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatPostDate } from "@/lib/utils";
import NotFoundPage from "./not-found";

function renderMarkdown(content: string): string {
  return content
    .trim()
    .replace(/### (.*?)(\n|$)/g, '<h2>$1</h2>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^(\d+)\. (.*?)(\n|$)/gm, '<li class="ml-4 list-decimal">$2</li>')
    .replace(/^- (.*?)(\n|$)/gm, '<li class="ml-4 list-disc">$1</li>')
    .replace(/(<li.*<\/li>)\n(<li)/g, '$1$2')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^/, '<p>')
    .concat('</p>');
}

export default function BlogPostPage() {
  const [match, params] = useRoute("/blog/:slug");
  
  if (!match || !params?.slug) {
    return <NotFoundPage />;
  }

  const post = blogPosts.find(p => p.slug === params.slug);

  if (!post) {
    return <NotFoundPage />;
  }

  const currentIndex = blogPosts.findIndex(p => p.slug === post.slug);
  const prevPost = currentIndex < blogPosts.length - 1 ? blogPosts[currentIndex + 1] : null;
  const nextPost = currentIndex > 0 ? blogPosts[currentIndex - 1] : null;

  const readingTime = Math.ceil(post.content.split(' ').length / 200);

  useSEO({
    title: `${post.title} | ${SITE_NAME} Blog`,
    description: post.excerpt,
    canonicalPath: `/blog/${post.slug}`,
    ogImage: `og-blog-${post.slug}`,
    keywords: `qr code, ${post.title.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').slice(0, 6).join(', ')}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "datePublished": post.date,
      "dateModified": post.date,
      "description": post.excerpt,
      "url": `${SITE_ORIGIN}/blog/${post.slug}`,
      "author": {
        "@type": "Person",
        "name": post.author
      },
      "publisher": {
        "@type": "Organization",
        "name": SITE_NAME,
        "url": SITE_ORIGIN
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `${SITE_ORIGIN}/blog/${post.slug}`
      }
    }
  });

  return (
    <article>
      <PageHeader
        title={post.title}
        narrow
        crumbs={[{ label: "Home", href: "/" }, { label: "Guides", href: "/blog" }, { label: post.title }]}
      >
        <p>{post.excerpt}</p>
        <p className="mt-4 text-sm">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time> · {post.author} · {readingTime} min read
        </p>
      </PageHeader>
      <div className="container pb-16 sm:pb-20">
        <div className="mx-auto max-w-3xl">
          <div
            className="prose prose-lg max-w-none border-t pt-8 text-foreground prose-headings:text-foreground prose-strong:text-foreground"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }}
          />
          <CreateCta />
          {(prevPost || nextPost) && (
            <nav aria-label="More guides" className="mt-12">
              <h2 className="text-xl font-bold">Keep reading</h2>
              <ul className="mt-3 border-b">
                {[nextPost, prevPost].map(
                  (other) =>
                    other && (
                      <li key={other.slug} className="border-t">
                        <Link
                          href={`/blog/${other.slug}`}
                          className="flex min-h-14 items-center py-3 text-lg font-semibold hover:underline"
                        >
                          {other.title}
                        </Link>
                      </li>
                    ),
                )}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </article>
  );
}
