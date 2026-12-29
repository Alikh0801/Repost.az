import { Injectable } from "@nestjs/common";
import {
  addCalendarDays as addDays,
  bakuCalendarDay,
  bakuDayStartInstant,
} from "../common/baku-time";
import { TtlCache } from "../common/ttl-cache";
import { PrismaService } from "../prisma/prisma.service";

const PUBLIC_VIEWS_KEY = "public-views";

type PublicViews = { totalViews: number; todayViews: number };

const DAY_LABELS = ["B.e", "Ç.a", "Çər", "C.a", "Cüm", "Şnb", "Baz"] as const;

function pctChange(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

function formatViews(value: number): number {
  return value;
}

@Injectable()
export class DashboardService {
  private readonly publicViewsCache = new TtlCache<PublicViews>(60_000);

  constructor(private readonly prisma: PrismaService) {}

  /** Saytda göstərilən saylar: admin paneldəki "Ümumi baxış" və "Bu gün baxış" ilə eynidir. */
  async getPublicViews(): Promise<PublicViews> {
    const cached = this.publicViewsCache.get(PUBLIC_VIEWS_KEY);
    if (cached) return cached;

    const [totalViews, todayViews] = await Promise.all([
      this.sumViews(),
      this.viewsOnDay(bakuCalendarDay(new Date())),
    ]);
    const views = { totalViews, todayViews };
    this.publicViewsCache.set(PUBLIC_VIEWS_KEY, views);
    return views;
  }

  private async sumViews() {
    const { _sum } = await this.prisma.article.aggregate({
      _sum: { viewCount: true },
    });
    return _sum.viewCount ?? 0;
  }

  private async viewsOnDay(date: Date) {
    const stat = await this.prisma.dailyViewStat.findUnique({ where: { date } });
    return stat?.views ?? 0;
  }

  async getStats() {
    const now = new Date();
    const today = bakuCalendarDay(now);
    const yesterday = addDays(today, -1);
    const weekStart = addDays(today, -((today.getUTCDay() + 6) % 7));
    const lastWeekStart = addDays(weekStart, -7);

    const [
      totalArticles,
      totalViews,
      todayViews,
      yesterdayViews,
      thisWeekArticles,
      lastWeekArticles,
      dailyStats,
    ] = await Promise.all([
      this.prisma.article.count({ where: { status: "published" } }),
      this.sumViews(),
      this.viewsOnDay(today),
      this.viewsOnDay(yesterday),
      this.prisma.article.count({
        where: {
          status: "published",
          publishedAt: { gte: bakuDayStartInstant(weekStart), lte: now },
        },
      }),
      this.prisma.article.count({
        where: {
          status: "published",
          publishedAt: {
            gte: bakuDayStartInstant(lastWeekStart),
            lt: bakuDayStartInstant(weekStart),
          },
        },
      }),
      this.prisma.dailyViewStat.findMany({
        where: {
          date: { gte: lastWeekStart, lte: addDays(weekStart, 6) },
        },
        orderBy: { date: "asc" },
      }),
    ]);

    const statMap = new Map(
      dailyStats.map((row) => [row.date.getTime(), row.views]),
    );

    const thisWeekViews: number[] = [];
    const lastWeekViews: number[] = [];

    for (let i = 0; i < 7; i++) {
      const thisDay = addDays(weekStart, i);
      const lastDay = addDays(lastWeekStart, i);
      thisWeekViews.push(statMap.get(thisDay.getTime()) ?? 0);
      lastWeekViews.push(statMap.get(lastDay.getTime()) ?? 0);
    }

    return {
      totalArticles,
      totalViews,
      todayViews,
      totalArticlesChangePct: pctChange(thisWeekArticles, lastWeekArticles),
      todayViewsChangePct: pctChange(todayViews, yesterdayViews),
      weeklyViews: {
        labels: [...DAY_LABELS],
        thisWeek: thisWeekViews,
        lastWeek: lastWeekViews,
      },
      formatted: {
        totalViews: formatViews(totalViews),
        todayViews: formatViews(todayViews),
      },
    };
  }
}
