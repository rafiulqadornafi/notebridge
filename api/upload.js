import { handleUpload } from "@vercel/blob/client";
import { verifyFirebaseToken } from "./_auth.js";

const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
];

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }
    try {
      const body = await request.json();
      const result = await handleUpload({
        body,
        request,
        onBeforeGenerateToken: async (pathname, clientPayload) => {
          const user = await verifyFirebaseToken(clientPayload);
          if (!pathname.startsWith(`users/${user.uid}/`)) {
            throw new Error("You can only upload to your own folder");
          }
          return {
            allowedContentTypes: ALLOWED_TYPES,
            maximumSizeInBytes: MAX_BYTES,
            addRandomSuffix: false,
            tokenPayload: JSON.stringify({ uid: user.uid }),
          };
        },
        onUploadCompleted: async () => {
        },
      });
      return Response.json(result);
    } catch (error) {
      return Response.json(
        { error: error?.message || "Upload not allowed" },
        { status: 400 }
      );
    }
  },
};
