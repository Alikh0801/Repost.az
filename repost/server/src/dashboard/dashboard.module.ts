import { Module } from "@nestjs/common";
import { DashboardController, StatsController } from "./dashboard.controller";
import { DashboardService } from "./dashboard.service";

@Module({
  controllers: [DashboardController, StatsController],
  providers: [DashboardService],
})
export class DashboardModule {}
