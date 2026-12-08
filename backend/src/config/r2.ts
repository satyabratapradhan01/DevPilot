import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import dotenv from "dotenv";
dotenv.config();

/**
 * Cloudflare R2 through its S3-compatible API.
 * Objects stay private; reads go through the server or a short-lived signed URL.
 */
const { R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;

export const r2Enabled = Boolean(R2_ACCOUNT_ID && R2_BUCKET && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY);

const client = r2Enabled
  ? new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID!, secretAccessKey: R2_SECRET_ACCESS_KEY! },
    })
  : null;

function requireClient() {
  if (!client) throw new Error("R2 storage is not configured. Set the R2_* variables in backend/.env.");
  return client;
}

export async function putObject(key: string, body: Buffer, contentType: string) {
  await requireClient().send(
    new PutObjectCommand({ Bucket: R2_BUCKET, Key: key, Body: body, ContentType: contentType }),
  );
  return key;
}

export async function getObject(key: string): Promise<{ body: Buffer; contentType?: string }> {
  const res = await requireClient().send(new GetObjectCommand({ Bucket: R2_BUCKET, Key: key }));
  const bytes = await res.Body!.transformToByteArray();
  return { body: Buffer.from(bytes), contentType: res.ContentType };
}

/** A temporary read link; R2 allows up to 7 days. */
export function signedUrl(key: string, expiresIn = 60 * 60 * 24 * 7) {
  return getSignedUrl(requireClient(), new GetObjectCommand({ Bucket: R2_BUCKET, Key: key }), { expiresIn });
}
