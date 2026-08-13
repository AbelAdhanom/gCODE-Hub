import { Controller, Get, Query, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ProductsService } from './products.service';
import { QueryProductsDto } from './dto';

@Controller('v1/public/products')
export class PublicProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() query: QueryProductsDto) {
    return this.productsService.findPublished(query);
  }

  @Get('tags')
  @HttpCode(HttpStatus.OK)
  async getAvailableTags() {
    const tags = await this.productsService.getAvailableTags();
    return {
      success: true,
      message: 'Available tags retrieved successfully',
      data: tags,
    };
  }

  @Get(':slug')
  @HttpCode(HttpStatus.OK)
  async findBySlug(@Param('slug') slug: string) {
    const product = await this.productsService.findBySlug(slug);
    return {
      success: true,
      message: 'Product retrieved successfully',
      data: product,
    };
  }
}
