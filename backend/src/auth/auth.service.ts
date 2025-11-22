import { Injectable, UnauthorizedException, ConflictException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { InstantDBService } from '../integrations/instantdb/instantdb.service';
import { LoginDto, RegisterDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly instantDBService: InstantDBService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, businessName, industry } = registerDto;

    // Check if business already exists
    const existingBusiness = await this.instantDBService.getBusinessByEmail(email);
    if (existingBusiness) {
      throw new ConflictException('Business with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create business with default voice profile
    const business = await this.instantDBService.createBusiness({
      name: businessName,
      email,
      password: hashedPassword,
      voice_profile: {
        tone: 'professional',
        industry: industry || 'general',
        values: [],
        keywords: [],
        restrictions: [],
      },
      logo_url: '',
      google_drive_folder_id: '',
    } as any);

    this.logger.log(`New business registered: ${businessName}`);

    // Generate JWT token
    const payload = { email, sub: business.id };
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      business: {
        id: business.id,
        name: business.name,
        email: business.email,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Find business by email
    const business = await this.instantDBService.getBusinessByEmail(email);
    if (!business) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, (business as any).password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT token
    const payload = { email: business.email, sub: business.id };
    const access_token = this.jwtService.sign(payload);

    this.logger.log(`Business logged in: ${business.name}`);

    return {
      access_token,
      business: {
        id: business.id,
        name: business.name,
        email: business.email,
      },
    };
  }

  async validateToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      const business = await this.instantDBService.getBusinessById(payload.sub);

      if (!business) {
        throw new UnauthorizedException('Invalid token');
      }

      return {
        id: business.id,
        email: business.email,
        name: business.name,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
