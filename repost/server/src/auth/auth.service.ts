import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { FixedWindowLimiter } from "../common/fixed-window-limiter";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";

const LOGIN_WINDOW_MS = 15 * 60_000;
const MAX_LOGIN_ATTEMPTS_PER_IP = 10;

@Injectable()
export class AuthService {
  private readonly loginAttempts = new FixedWindowLimiter(LOGIN_WINDOW_MS);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto, ip: string) {
    // Uğursuz olsa da olmasa da hər cəhd sayılır: paralel sorğularla limiti keçmək olmur
    if (this.loginAttempts.hit(ip) > MAX_LOGIN_ATTEMPTS_PER_IP) {
      throw new HttpException(
        "Çox sayda uğursuz giriş cəhdi. 15 dəqiqə sonra yenidən cəhd edin.",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    this.loginAttempts.reset(ip);

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }
}
