import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { Roles, RolesGuard } from "../auth/guards/roles.guard";
import { HttpCache } from "../common/http-cache.decorator";
import { DashboardService } from "./dashboard.service";

@ApiTags("stats")
@Controller("stats")
export class StatsController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("views")
  @HttpCache(60, 120)
  async getTotalViews() {
    return { totalViews: await this.dashboardService.getPublicTotalViews() };
  }
}

@ApiTags("admin-dashboard")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.admin, UserRole.editor)
@Controller("admin/dashboard")
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("stats")
  getStats() {
    return this.dashboardService.getStats();
  }
}
