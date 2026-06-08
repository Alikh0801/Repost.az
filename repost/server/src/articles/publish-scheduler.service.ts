import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ArticlesService } from "./articles.service";

@Injectable()
export class PublishSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PublishSchedulerService.name);
  private timer: ReturnType<typeof setInterval> | null = null;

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
      this.logger.warn(
        `Planlaşdırılmış dərc uğursuz: ${error instanceof Error ? error.message : error}`,
      );
    }
  }
}
