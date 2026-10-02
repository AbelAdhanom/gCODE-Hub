import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { FaqsService } from './faqs.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('v1/faqs')
export class PublicFaqsController {
  constructor(private readonly faqsService: FaqsService) {}

  @Get()
  findAll() {
    return this.faqsService.findAll(true); // only published
  }
}

@Controller('v1/admin/faqs')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminFaqsController {
  constructor(private readonly faqsService: FaqsService) {}

  @Post()
  create(@Body() createDto: any) {
    return this.faqsService.create(createDto);
  }

  @Get()
  findAll() {
    return this.faqsService.findAll(false); // all FAQs
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.faqsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDto: any) {
    return this.faqsService.update(id, updateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.faqsService.remove(id);
  }
}
