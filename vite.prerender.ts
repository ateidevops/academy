import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react-swc";
import { build, type Plugin, type ResolvedConfig } from "vite";

/** What src/prerender/entry.tsx exports. */
interface Entry {
  render: (path: string) => string;
  PUBLIC_PAGES: { path: string; title: string; description: string }[];
  SITE: string;
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const replaceMeta = (html: string, attribute: string, content: string) =>
  html.replace(new RegExp(`(<meta ${attribute} content=")[^"]*`), (_, start) => start + escape(content));

/**
 * Search engines get a finished HTML file for every public page, with its text, title and description, and a sitemap.
 * Every other address gets shell.html: the empty page that the app fills in, which asks search engines to leave it out.
 */
export function prerender(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "academy-prerender",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const root = config.root;
      const out = path.resolve(root, config.build.outDir);
      const temp = path.resolve(root, "node_modules/.academy-prerender");
      const src = path.resolve(root, "src");
      await build({
        root,
        configFile: false,
        logLevel: "warn",
        publicDir: false,
        plugins: [react()],
        resolve: { alias: [{ find: "@/integrations/supabase/client", replacement: path.join(src, "prerender/supabase.ts") }, { find: "@", replacement: src }], dedupe: config.resolve.dedupe },
        ssr: { noExternal: true },
        build: { ssr: path.join(src, "prerender/entry.tsx"), outDir: temp, emptyOutDir: true, minify: false, rollupOptions: { output: { entryFileNames: "entry.mjs" } } },
      });

      const { render, PUBLIC_PAGES, SITE } = (await import(`${pathToFileURL(path.join(temp, "entry.mjs")).href}?t=${Date.now()}`)) as Entry;
      const shell = await readFile(path.join(out, "index.html"), "utf8");
      const slot = '<div id="root"></div>';
      if (!shell.includes(slot)) throw new Error("index.html has no empty root element to fill in.");
      await writeFile(path.join(out, "shell.html"), shell.replace("</title>", '</title>\n    <meta name="robots" content="noindex" />'));

      for (const page of PUBLIC_PAGES) {
        const body = render(page.path);
        if (!body.includes("<h1")) throw new Error(`${page.path} has no heading, so it did not render.`);
        const url = SITE + page.path;
        const data = {
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          name: "Atei Devops Academy",
          url: `${SITE}/`,
          logo: `${SITE}/favicon.png`,
          email: "academy@ateidevops.co.ke",
          address: { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
          parentOrganization: { "@type": "Organization", name: "Atei Devops", url: "https://ateidevops.co.ke/" },
        };
        let html = shell.replace(/<title>[^<]*<\/title>/, () => `<title>${escape(page.title)}</title>\n    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />`);
        html = replaceMeta(html, 'name="description"', page.description);
        for (const kind of ['property="og:', 'name="twitter:']) {
          html = replaceMeta(html, `${kind}title"`, page.title);
          html = replaceMeta(html, `${kind}description"`, page.description);
        }
        if (page.path === "/") html = html.replace("</head>", () => `<script type="application/ld+json">${JSON.stringify(data)}</script>\n</head>`);
        html = html.replace(slot, () => `<div id="root">${body}</div>`);
        const folder = path.join(out, page.path);
        await mkdir(folder, { recursive: true });
        await writeFile(path.join(folder, "index.html"), html);
      }

      await writeFile(
        path.join(out, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PUBLIC_PAGES.map((p) => `  <url><loc>${SITE}${p.path}</loc></url>`).join("\n")}\n</urlset>\n`,
      );
      await rm(temp, { recursive: true, force: true });
      config.logger.info(`Wrote ${PUBLIC_PAGES.length} public pages, shell.html and sitemap.xml`);
    },
  };
}
