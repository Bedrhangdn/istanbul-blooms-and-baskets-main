import { createFileRoute } from "@tanstack/react-router";

// Serves admin-uploaded product photos from the private "product-images" bucket.
// Only that bucket is reachable and it holds nothing but public product photos.
export const Route = createFileRoute("/api/public/product-image/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(path) || path.includes("..")) {
          return new Response("Not found", { status: 404 });
        }
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!url || !key) return new Response("Not configured", { status: 500 });
        const upstream = await fetch(`${url.replace(/\/+$/, "")}/storage/v1/object/product-images/${path}`, {
          headers: { apikey: key },
        });
        if (!upstream.ok || !upstream.body) return new Response("Not found", { status: 404 });
        const type = upstream.headers.get("content-type") ?? "application/octet-stream";
        if (!type.startsWith("image/")) return new Response("Not found", { status: 404 });
        return new Response(upstream.body, {
          headers: {
            "Content-Type": type,
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
