import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function getSignatureKey(
  secretKey: string,
  dateStamp: string,
  region: string,
  service: string
): Buffer {
  const kDate = hmacSha256(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  return hmacSha256(kService, 'aws4_request');
}

export function isR2Configured(): boolean {
  return (
    process.env.STORAGE_PROVIDER === 's3' &&
    Boolean(process.env.S3_ENDPOINT) &&
    Boolean(process.env.S3_BUCKET) &&
    Boolean(process.env.S3_ACCESS_KEY_ID) &&
    Boolean(process.env.S3_SECRET_ACCESS_KEY) &&
    Boolean(process.env.S3_PUBLIC_URL)
  );
}

/**
 * Envoie un buffer image vers Cloudflare R2 (compatible S3 SigV4) sans dépendance externe.
 * Si R2 n'est pas configuré, sauvegarde en local dans public/uploads/ (si possible) ou retourne null.
 */
export async function uploadToR2OrLocal(
  buffer: Buffer,
  objectKey: string,
  contentType = 'image/jpeg'
): Promise<{ url: string; provider: 'r2' | 'local' } | null> {
  if (isR2Configured()) {
    const endpoint = process.env.S3_ENDPOINT!.replace(/\/+$/, '');
    const bucket = process.env.S3_BUCKET!;
    const region = process.env.S3_REGION || 'auto';
    const accessKey = process.env.S3_ACCESS_KEY_ID!;
    const secretKey = process.env.S3_SECRET_ACCESS_KEY!;
    const publicBase = process.env.S3_PUBLIC_URL!.replace(/\/+$/, '');

    const cleanKey = objectKey.replace(/^\/+/, '');
    const targetUrl = new URL(`${endpoint}/${bucket}/${cleanKey}`);

    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
    const dateStamp = amzDate.slice(0, 8);
    const payloadHash = sha256Hex(buffer);

    const canonicalUri = targetUrl.pathname;
    const canonicalHeaders =
      `content-type:${contentType}\n` +
      `host:${targetUrl.host}\n` +
      `x-amz-content-sha256:${payloadHash}\n` +
      `x-amz-date:${amzDate}\n`;
    const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

    const canonicalRequest = [
      'PUT',
      canonicalUri,
      '',
      canonicalHeaders,
      signedHeaders,
      payloadHash,
    ].join('\n');

    const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
    const stringToSign = [
      'AWS4-HMAC-SHA256',
      amzDate,
      credentialScope,
      sha256Hex(canonicalRequest),
    ].join('\n');

    const signingKey = getSignatureKey(secretKey, dateStamp, region, 's3');
    const signature = crypto
      .createHmac('sha256', signingKey)
      .update(stringToSign, 'utf8')
      .digest('hex');

    const authorization =
      `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, ` +
      `SignedHeaders=${signedHeaders}, Signature=${signature}`;

    const res = await fetch(targetUrl.toString(), {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'x-amz-content-sha256': payloadHash,
        'x-amz-date': amzDate,
        Authorization: authorization,
      },
      body: new Uint8Array(buffer),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Échec upload Cloudflare R2 (${res.status}): ${errText}`);
    }

    return {
      url: `${publicBase}/${cleanKey}`,
      provider: 'r2',
    };
  }

  // Fallback local (uniquement en dev ou si STORAGE_PROVIDER="local")
  if (process.env.STORAGE_PROVIDER === 'local') {
    const uploadDir = process.env.LOCAL_UPLOAD_DIR || './public/uploads';
    const fullPath = path.join(process.cwd(), uploadDir, objectKey);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);
    return {
      url: `/uploads/${objectKey.replace(/^\/+/, '')}`,
      provider: 'local',
    };
  }

  return null;
}
