import QRCode from 'qrcode';

export interface MemberQrPayload {
  memberId: string;
  memberNumber: string;
  fullName: string;
  church: string;
  issuedAt: string;
  checksum: string;
}

/**
 * Génère un QR Code haute résolution en Data URL PNG
 */
export async function generateQrCodeDataUrl(textOrObject: string | object): Promise<string> {
  const content = typeof textOrObject === 'string' ? textOrObject : JSON.stringify(textOrObject);
  
  try {
    const dataUrl = await QRCode.toDataURL(content, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 320,
      color: {
        dark: '#14234b', // deep church navy
        light: '#ffffff',
      },
    });
    return dataUrl;
  } catch (err) {
    console.error('Erreur génération QR Code:', err);
    throw new Error('Impossible de générer le code QR');
  }
}
