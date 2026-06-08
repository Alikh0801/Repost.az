import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ArticlesService } from "./articles.service";

function isScheduledEnumMissing(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("22P02") ||
    message.includes('enum "ArticleStatus"') ||
    message.includes('"scheduled"')
  );
}

@Injectable()
export class PublishSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PublishSchedulerService.name);
  private timer: ReturnType<typeof setInterval> | null = null;
  private migrationHintLogged = false;

  constructor(
    private readonly articlesService: ArticlesService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit() {
    const intervalMs = Number(
      this.config.get<string>("PUBLISH_SCHEDULER_INTERVAL_MS", "60000"),
    );

    void this.tick();
    this.timer = setInterval(() => void this.tick(), intervalMs);
    this.logger.log(
      `Planlaşdırılmış dərc yoxlanışı aktiv: hər ${intervalMs / 1000} san`,
    );
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private async tick() {
    try {
      const count = await this.articlesService.publishDueScheduledArticles();
      if (count > 0) {
        this.logger.log(`${count} planlaşdırılmış xəbər dərc olundu`);
      }
    } catch (error) {
      if (isScheduledEnumMissing(error)) {
        if (!this.migrationHintLogged) {
          this.migrationHintLogged = true;
          this.logger.error(
            'Planlaşdırma üçün DB migration lazımdır. Supabase SQL Editor-də işlədin: ALTER TYPE "ArticleStatus" ADD VALUE IF NOT EXISTS \'scheduled\';',
          );
          if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
          }
        }
        return;
      }

      this.logger.warn(
        `Planlaşdırılmış dərc uğursuz: ${error instanceof Error ? error.message : error}`,
      );
    }
  }
}
