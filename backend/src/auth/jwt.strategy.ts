import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InstantDBService } from '../integrations/instantdb/instantdb.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly instantDBService: InstantDBService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    const business = await this.instantDBService.getBusinessById(payload.sub);

    if (!business) {
      throw new UnauthorizedException('Business not found');
    }

    return {
      id: payload.sub,
      email: payload.email,
      name: business.name,
    };
  }
}
