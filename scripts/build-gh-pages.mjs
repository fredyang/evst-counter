import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const rootDir = resolve(import.meta.dirname, '..');
const outDir = join(rootDir, 'dist', 'gh-pages');

const rawBasePath = process.env.PAGES_BASE_PATH || '/evst-counter/';
const basePath = rawBasePath.endsWith('/') ? rawBasePath : `${rawBasePath}/`;

const apps = [
  {
    name: 'svc-counter',
    title: 'Service Counter',
    description: 'Angular signals in a service',
  },
  {
    name: 'ngrx-counter',
    title: 'NgRx Counter',
    description: 'NgRx Store and Effects',
  },
  {
    name: 'evst-ngrx-counter',
    title: 'EVST NgRx Counter',
    description: 'EVST implementation backed by NgRx',
  },
];

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const app of apps) {
  const baseHref = `${basePath}${app.name}/`;
  console.log(`\nBuilding ${app.name} with base-href ${baseHref}...`);
  execFileSync(
    'npm',
    ['run', 'build', `--workspace=${app.name}`, '--', '--base-href', baseHref, '--source-map'],
    {
      cwd: rootDir,
      stdio: 'inherit',
      env: {
        ...process.env,
        NG_CLI_ANALYTICS: 'false',
      },
    },
  );

  const browserDist = join(rootDir, 'apps', app.name, 'dist', app.name, 'browser');
  const targetDir = join(outDir, app.name);
  cpSync(browserDist, targetDir, { recursive: true });
}

writeFileSync(join(outDir, '.nojekyll'), '');

const cardsHtml = apps
  .map(
    (app) => `      <a class="card" href="./${app.name}/">
        <h2>${app.title}</h2>
        <p class="pkg">${app.name}</p>
        <p class="desc">${app.description}</p>
        <span class="cta">Open app &rarr;</span>
      </a>`,
  )
  .join('\n');

const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>EVST Counter Apps</title>
    <style>
      :root {
        color-scheme: light dark;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 2rem;
        background: #f6f8fa;
        color: #1f2328;
      }
      @media (prefers-color-scheme: dark) {
        body {
          background: #0d1117;
          color: #e6edf3;
        }
        .card {
          background: #161b22;
          border-color: #30363d;
        }
        .pkg {
          color: #8b949e;
        }
      }
      main {
        max-width: 860px;
        width: 100%;
      }
      h1 {
        margin: 0 0 0.5rem;
        font-size: 2rem;
      }
      .subtitle {
        margin: 0 0 2rem;
        opacity: 0.8;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 1rem;
      }
      .card {
        display: flex;
        flex-direction: column;
        padding: 1.25rem;
        border-radius: 12px;
        border: 1px solid #d0d7de;
        background: #ffffff;
        text-decoration: none;
        color: inherit;
        transition: transform 0.15s ease, border-color 0.15s ease;
      }
      .card:hover {
        transform: translateY(-2px);
        border-color: #0969da;
      }
      .card h2 {
        margin: 0 0 0.25rem;
        font-size: 1.15rem;
      }
      .pkg {
        margin: 0 0 0.75rem;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.85rem;
        color: #57606a;
      }
      .desc {
        margin: 0 0 1.25rem;
        flex: 1;
        line-height: 1.4;
      }
      .cta {
        font-weight: 600;
        color: #0969da;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>EVST Counter</h1>
      <p class="subtitle">
        Three Angular implementations of the same counter sharing a UI and persistence layer.
      </p>
      <div class="grid">
${cardsHtml}
      </div>
    </main>
  </body>
</html>
`;

writeFileSync(join(outDir, 'index.html'), indexHtml);
console.log(`\nGitHub Pages bundle ready at ${outDir}`);
