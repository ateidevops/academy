import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { publicPage, SITE } from "@/lib/publicPages";

/** Keeps the title and the address for search engines right when someone moves between pages. */
export default function PublicTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = publicPage(pathname);
    // Other pages set their own title after this.
    document.title = page?.title ?? "Atei Devops Academy";
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!page) {
      link?.remove();
      return;
    }
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.append(link);
    }
    link.href = SITE + page.path;
  }, [pathname]);
  return null;
}
