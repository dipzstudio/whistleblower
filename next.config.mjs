/** @type {import('next').NextConfig} */
export default {
  // Static site: `npm run build` writes plain HTML/JS/CSS to ./out, which Cloudflare Pages serves.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};
