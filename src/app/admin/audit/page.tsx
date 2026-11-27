import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import AuditLogViewer from '@/components/AuditLogViewer';

export default async function AdminAuditPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/connexion');
  }

  const role = (session.user as any).role;
  if (role !== 'ADMIN' && role !== 'PASTOR_COUNCIL') {
    redirect('/connexion');
  }

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  const safeLogs = logs.map((log) => ({
    id: log.id,
    userId: log.userId,
    userEmail: log.userEmail,
    userName: log.userName,
    userRole: log.userRole,
    action: log.action,
    targetType: log.targetType,
    targetId: log.targetId,
    details: log.details,
    ipAddress: log.ipAddress,
    createdAt: log.createdAt.toISOString(),
  }));

  return <AuditLogViewer logs={safeLogs} />;
}
