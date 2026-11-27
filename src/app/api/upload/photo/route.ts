import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { uploadToR2OrLocal } from '@/lib/r2-storage';

const STAFF_ROLES = new Set([
  'ADMIN',
  'PASTOR_COUNCIL',
  'SECRETARY',
  'CHILDREN_SECRETARY',
]);

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const userRole = (session.user as any).role as string;
    const ownMemberId = (session.user as any).memberId as string | null;

    const body = await req.json();
    const { dataUrl, memberId, saveToProfile } = body as {
      dataUrl?: string;
      memberId?: string;
      saveToProfile?: boolean;
    };

    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return NextResponse.json({ error: 'Image invalide.' }, { status: 400 });
    }

    const targetMemberId = memberId || ownMemberId;
    if (!targetMemberId) {
      return NextResponse.json({ error: 'Identifiant membre manquant.' }, { status: 400 });
    }

    if (memberId && memberId !== ownMemberId && !STAFF_ROLES.has(userRole)) {
      return NextResponse.json({ error: 'Accès non autorisé.' }, { status: 403 });
    }

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: 'Format base64 invalide.' }, { status: 400 });
    }

    const contentType = match[1];
    const buffer = Buffer.from(match[2], 'base64');

    // Après compression client, une photo ne devrait jamais dépasser 600 Ko
    if (buffer.length > 600 * 1024) {
      return NextResponse.json(
        { error: 'Image trop lourde après compression (max 600 Ko).' },
        { status: 400 }
      );
    }

    const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
    const objectKey = `members/${targetMemberId}-${Date.now()}.${ext}`;

    let finalUrl = dataUrl;
    let provider: 'r2' | 'local' | 'inline' = 'inline';

    const uploaded = await uploadToR2OrLocal(buffer, objectKey, contentType);
    if (uploaded) {
      finalUrl = uploaded.url;
      provider = uploaded.provider;
    }

    if (saveToProfile) {
      await prisma.member.update({
        where: { id: targetMemberId },
        data: { photoUrl: finalUrl },
      });
    }

    return NextResponse.json({
      success: true,
      url: finalUrl,
      provider,
      sizeBytes: buffer.length,
    });
  } catch (err: any) {
    console.error('Erreur upload photo:', err);
    return NextResponse.json(
      { error: err?.message || "Erreur lors de l'envoi de la photo." },
      { status: 500 }
    );
  }
}
