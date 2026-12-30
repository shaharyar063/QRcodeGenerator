import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { Suspense, lazy } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

import { useScrollToTop } from "@/lib/scroll";
import HomePage from "@/pages/HomePage";
import NotFound from "@/pages/not-found";

const IllustrationsPage = lazy(() => import("@/pages/IllustrationsPage"));
const QRTypePage = lazy(() => import("@/pages/QRTypePage"));
const BlogListPage = lazy(() => import("@/pages/BlogListPage"));
const BlogPostPage = lazy(() => import("@/pages/BlogPostPage"));
const FaqPage = lazy(() => import("@/pages/FaqPage"));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

function SiteRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/qr-code-generator/:type" component={QRTypePage} />
        <Route path="/blog" component={BlogListPage} />
        <Route path="/blog/:slug" component={BlogPostPage} />
        <Route path="/faq" component={FaqPage} />
        <Route path="/privacy-policy" component={PrivacyPage} />
        <Route path="/terms" component={TermsPage} />
        <Route path="/contact" component={ContactPage} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function AppShell() {
  const [location] = useLocation();
  useScrollToTop();
  const isIllustrationsDev = location === "/dev/illustrations";

  if (isIllustrationsDev) {
    return (
      <Suspense fallback={<PageLoader />}>
        <IllustrationsPage />
      </Suspense>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <a href="#main" className="btn btn-primary fixed top-2 left-2 z-[60] -translate-y-20 focus:translate-y-0">
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        <SiteRoutes />
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <AppShell />
    </WouterRouter>
  );
}

export default App;
