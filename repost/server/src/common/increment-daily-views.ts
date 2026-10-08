import { PrismaService } from "../prisma/prisma.service";
import { bakuCalendarDay } from "./baku-time";

/** Bugünkü (Bakı vaxtı ilə) gündəlik baxış sayğacına əlavə edir. */
export async function incrementDailyViews(
  prisma: PrismaService,
  amount: number,
): Promise<void> {
  if (amount <= 0) return;

  const today = bakuCalendarDay();

  await prisma.dailyViewStat.upsert({
    where: { date: today },
    create: { date: today, views: amount },
    update: { views: { increment: amount } },
  });
}
