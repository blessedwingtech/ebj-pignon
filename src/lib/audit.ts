import prisma from './prisma';

export interface AuditParams {
  userId?: string | null;
  userEmail?: string | null;
  userName?: string | null;
  userRole?: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
}

export async function logAudit(params: AuditParams) {
  try {
    return await prisma.auditLog.create({
      data: {
        userId: params.userId || null,
        userEmail: params.userEmail || null,
        userName: params.userName || null,
        userRole: params.userRole || null,
        action: params.action,
        targetType: params.targetType || null,
        targetId: params.targetId || null,
        details: params.details || null,
        ipAddress: params.ipAddress || null,
      },
    });
  } catch (error) {
    console.error('AuditLog Error:', error);
    return null;
  }
}
