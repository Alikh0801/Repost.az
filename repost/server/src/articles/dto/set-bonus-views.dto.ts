import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Max, Min } from "class-validator";

export class SetBonusViewsDto {
  @ApiProperty({ example: 350, description: "Əl ilə əlavə olunan oxunuş sayı" })
  @IsInt({ message: "Oxunuş sayı tam ədəd olmalıdır" })
  @Min(0, { message: "Oxunuş sayı mənfi ola bilməz" })
  @Max(10_000_000, { message: "Oxunuş sayı çox böyükdür" })
  bonusViews!: number;
}
