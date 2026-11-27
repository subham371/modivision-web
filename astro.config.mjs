// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Preview at a sub-folder (e.g. https://subham371.github.io/modivision-web/) before the domain is connected.
 * Set BASE_PATH=/modivision-web when building; leave it unset for www.modivision.in.
 * The site's links are written from the root ("/about/"), so after the build this prefixes every
 * root link in the HTML and CSS with the folder. Content files and the admin panel are unaffected.
 */
const BASE = (process.env.BASE_PATH ?? '').replace(/\/$/, '');

function basePath() {
  return {
    name: 'base-path',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (!BASE) return;
        const root = fileURLToPath(dir);
        for (const rel of await readdir(root, { recursive: true })) {
          if (!/\.(html|css)$/.test(rel)) continue;
          const f = join(root, rel);
          let s = await readFile(f, 'utf8');
          s = s.replace(/(\s(?:href|src|poster|data-lg|data-sm|action|srcset)=["'])\/(?!\/)/g, `$1${BASE}/`)
               .replace(/url\(\s*(["']?)\/(?!\/)/g, `url($1${BASE}/`);
          await writeFile(f, s);
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://www.modivision.in',
  trailingSlash: 'ignore',
  integrations: [sitemap(), basePath()],
});
