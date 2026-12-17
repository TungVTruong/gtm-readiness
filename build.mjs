import { cp, mkdir, rm } from 'node:fs/promises';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const file of ['index.html','styles.css','app.mjs','model.mjs','data.json','site.mjs','offer.mjs','pdf.mjs','export.mjs','favicon.svg','favicon.ico','apple-touch-icon.png','og.png','robots.txt','sitemap.xml','assets']) {
  await cp(file, `dist/${file}`, { recursive: true });
}
console.log('Static site built in dist/');
