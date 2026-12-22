import { get, del } from "@vercel/blob";
import { verifyFirebaseToken, bearerToken } from "./_auth.js";

async function authorize(request) {
  const user = await verifyFirebaseToken(bearerToken(request));
  const url = new URL(request.url);
  const pathname = url.searchParams.get("pathname") || "";
  if (!pathname.startsWith(`users/${user.uid}/`)) {
    throw new Error("This file does not belong to you");
  }
  return { user, pathname, download: url.searchParams.get("download") === "1" };
}

export default {
  async fetch(request) {
    try {
      const { pathname, download } = await authorize(request);

      if (request.method === "DELETE") {
        await del(pathname);
        return Response.json({ ok: true });
      }
      if (request.method !== "GET") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      const result = await get(pathname, { access: "private", useCache: false });
      if (!result || result.statusCode !== 200 || !result.stream) {
        return Response.json({ error: "File not found" }, { status: 404 });
      }
      const filename = pathname.split("/").pop() || "file";
      const headers = new Headers();
      headers.set("Content-Type", result.blob.contentType || "application/octet-stream");
      headers.set(
        "Content-Disposition",
        `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(filename)}`
      );
      headers.set("Cache-Control", "private, no-store");
      headers.set("X-Content-Type-Options", "nosniff");
      return new Response(result.stream, { headers });
    } catch (error) {
      const message = error?.message || "Not allowed";
      const status = /login|token|belong/i.test(message) ? 401 : 400;
      return Response.json({ error: message }, { status });
    }
  },
};
