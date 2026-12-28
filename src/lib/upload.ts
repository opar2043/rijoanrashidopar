import api from "@/service/api";

export type UploadedImage = { url: string; publicId: string };

/**
 * Uploads an image straight to Cloudinary using a short-lived signature from
 * the server (POST /admin/uploads/sign), reporting progress 0–100.
 */
export async function uploadImage(
  file: File,
  { folder = "project", onProgress }: { folder?: string; onProgress?: (percent: number) => void } = {}
): Promise<UploadedImage> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file");
  if (file.size > 10 * 1024 * 1024) throw new Error("Images must be 10 MB or smaller");

  const { data: sign } = await api.post("/admin/uploads/sign", { folder });
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sign.apiKey);
  form.append("timestamp", String(sign.timestamp));
  form.append("signature", sign.signature);
  form.append("folder", sign.folder);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && body.secure_url) {
          resolve({ url: body.secure_url, publicId: body.public_id });
        } else {
          reject(new Error(body?.error?.message || "Upload failed"));
        }
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error while uploading"));
    xhr.send(form);
  });
}

/** Deletes an image that was uploaded in this session but never saved. */
export async function discardUpload(publicId: string) {
  if (!publicId) return;
  try {
    await api.delete("/admin/uploads", { data: { publicId } });
  } catch {
    // Best effort: a leftover image is harmless.
  }
}
