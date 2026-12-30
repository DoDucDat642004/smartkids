
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcrypt';
import { GamificationService } from 'src/gamification/gamification.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private gamificationService: GamificationService,
  ) {}

  async login(loginDto: { email: string; password: string }) {
    const { email, password } = loginDto;

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Email không tồn tại');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Mật khẩu sai');
    }

    const payload = { sub: user._id, email: user.email, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload);

    // Trả về token và thông tin user (để hiển thị frontend)
    // Ẩn password trước khi trả về
    const { password: _p, ...userInfo } = user.toObject();

    // Cập nhật tiến trình
    this.gamificationService
      .trackProgress(user._id.toString(), 'LOGIN', 1)
      .catch((err) => console.error(err));

    return {
      accessToken,
      user: userInfo,
    };
  }
}
