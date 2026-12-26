import fs from 'node:fs';
import path from 'node:path';
import Script from 'next/script';

// The UI markup (same design as the original HTML) lives in app/body.html.
// Its behaviour is the TypeScript in client/app.ts, compiled to public/app.js.
export default function Page() {
  const html = fs.readFileSync(path.join(process.cwd(), 'app', 'body.html'), 'utf8');
  return (
    <>
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />
      <Script src="/app.js" strategy="afterInteractive" />
    </>
  );
}
