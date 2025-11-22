import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ContentService } from './content.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateContentDto, UpdateContentDto, GenerateContentDto } from './dto/content.dto';

@Controller('content')
@UseGuards(JwtAuthGuard)
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get('daily/:date')
  async getContentByDate(
    @Param('date') date: string,
    @Request() req,
  ) {
    return this.contentService.getContentByDate(req.user.id, date);
  }

  @Get('range')
  async getContentByRange(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Request() req,
  ) {
    return this.contentService.getContentByRange(req.user.id, startDate, endDate);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createContent(
    @Body() createContentDto: CreateContentDto,
    @Request() req,
  ) {
    // Ensure the content belongs to the authenticated business
    createContentDto.business_id = req.user.id;
    return this.contentService.createContent(createContentDto);
  }

  @Post('generate')
  @HttpCode(HttpStatus.ACCEPTED)
  async generateContent(
    @Body() generateContentDto: GenerateContentDto,
    @Request() req,
  ) {
    // Ensure the content belongs to the authenticated business
    generateContentDto.business_id = req.user.id;
    return this.contentService.generateContent(generateContentDto);
  }

  @Put(':id')
  async updateContent(
    @Param('id') id: string,
    @Body() updateContentDto: UpdateContentDto,
  ) {
    return this.contentService.updateContent(id, updateContentDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteContent(@Param('id') id: string) {
    await this.contentService.deleteContent(id);
  }
}
