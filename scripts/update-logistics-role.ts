import prisma from '../src/lib/prisma';

async function main() {
  await prisma.user.updateMany({
    where: { email: 'logistique@ebjpignon.org' },
    data: { role: 'MINISTRY_LEADER', isLogisticsManager: true },
  });
  console.log('Successfully updated logistique@ebjpignon.org role to MINISTRY_LEADER');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
