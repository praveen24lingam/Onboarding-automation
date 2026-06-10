import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const accountId = process.env.R2_ACCOUNT_ID ?? '';
const bucket = process.env.R2_BUCKET ?? 'uploads';
const endpoint = accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '';

const client = new S3Client({
  region: 'auto',
  endpoint,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY ?? '',
    secretAccessKey: process.env.R2_SECRET_KEY ?? '',
  },
});

export async function generatePresignedPutUrl(key: string, contentType: string, ttlSeconds: number) {
  return getSignedUrl(
    client,
    new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
    { expiresIn: ttlSeconds },
  );
}

export function getPublicUrl(key: string) {
  return `https://${accountId}.r2.cloudflarestorage.com/${bucket}/${key}`;
}
