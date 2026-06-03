import { PrismaService } from "../prisma/prisma.service";

/** Bugünkü gündəlik baxış sayğacına əlavə edir (real baxış + view boost). */
export async function incrementDailyViews(
  prisma: PrismaService,
  amount: number,
): Promise<void> {
  if (amount <= 0) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.dailyViewStat.upsert({
    where: { date: today },
    create: { date: today, views: amount },
    update: { views: { increment: amount } },
  });
}
