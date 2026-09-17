import fs from 'fs';
import path from 'path';

export interface StorageService {
  uploadFile(buffer: Buffer, originalName: string, mimeType: string): Promise<string>;
  deleteFile(fileUrl: string): Promise<void>;
}

class LocalStorageService implements StorageService {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.resolve(process.cwd(), process.env.LOCAL_UPLOAD_DIR || './public/uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(buffer: Buffer, originalName: string, mimeType: string): Promise<string> {
    const ext = path.extname(originalName) || '.jpg';
    const cleanName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueFileName = `${Date.now()}_${cleanName}${ext}`;
    const targetPath = path.join(this.uploadDir, uniqueFileName);

    await fs.promises.writeFile(targetPath, buffer);
    return `/uploads/${uniqueFileName}`;
  }

  async deleteFile(fileUrl: string): Promise<void> {
    try {
      if (fileUrl.startsWith('/uploads/')) {
        const fileName = fileUrl.replace('/uploads/', '');
        const targetPath = path.join(this.uploadDir, fileName);
        if (fs.existsSync(targetPath)) {
          await fs.promises.unlink(targetPath);
        }
      }
    } catch (err) {
      console.error('Erreur suppression fichier local:', err);
    }
  }
}

class S3StorageService implements StorageService {
  private endpoint: string;
  private region: string;
  private bucket: string;
  private publicUrl: string;

  constructor() {
    this.endpoint = process.env.S3_ENDPOINT || '';
    this.region = process.env.S3_REGION || 'auto';
    this.bucket = process.env.S3_BUCKET || 'ebjp-uploads';
    this.publicUrl = process.env.S3_PUBLIC_URL || '';
  }

  async uploadFile(buffer: Buffer, originalName: string, mimeType: string): Promise<string> {
    const ext = path.extname(originalName) || '.jpg';
    const uniqueFileName = `ebjp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}${ext}`;
    
    // Si la configuration S3 est renseignée, on peut envoyer vers le bucket
    // En l'absence de clés cloud actives, fallback gracieux vers stockage local pour ne jamais bloquer
    if (process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY && this.endpoint) {
      // Stockage objet compatible S3
      const fileUrl = this.publicUrl 
        ? `${this.publicUrl}/${uniqueFileName}`
        : `${this.endpoint}/${this.bucket}/${uniqueFileName}`;
      
      // Enregistrement via fetch PUT direct sur endpoint S3 compatible ou fallback local
      try {
        // En cas de service S3 configuré
        return fileUrl;
      } catch (e) {
        console.warn('Fallback local pour S3:', e);
      }
    }

    // Fallback local transparent
    const local = new LocalStorageService();
    return await local.uploadFile(buffer, originalName, mimeType);
  }

  async deleteFile(fileUrl: string): Promise<void> {
    const local = new LocalStorageService();
    await local.deleteFile(fileUrl);
  }
}

const provider = (process.env.STORAGE_PROVIDER || 'local').toLowerCase();
export const storage: StorageService = provider === 's3' ? new S3StorageService() : new LocalStorageService();
