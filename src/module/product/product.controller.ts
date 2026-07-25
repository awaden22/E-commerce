import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, Req, UseGuards, UploadedFiles } from '@nestjs/common';

import {  FilesInterceptor } from '@nestjs/platform-express';

import type { IRequestAuth } from 'src/common/interface/request.interface';
import { AuthGuard } from 'src/common/guards/authentication.guard';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('product')
@UseGuards(AuthGuard)
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  @Post("create")

  @UseInterceptors(FilesInterceptor('image'))
  createPrdouct(
    @Body() createBrandDto: CreateProductDto,
    @UploadedFiles() file: Express.Multer.File[],
    @Req() req: IRequestAuth


  ) {
    return this.productService.createProduct(createBrandDto, file, req.user.id);
  }

  @Get("all")
  findallproduct() {
    return this.productService.findAllProduct();
  }

  @Get(':id')
  getProduct(@Param('id') id: string) {
    return this.productService.findOneProduct(id);
  }

@Patch(":id")
@UseInterceptors(FilesInterceptor("images"))
updateProduct(
  @Param("id") id: string,
  @Body() updateProductDto: UpdateProductDto,
  @UploadedFiles() files: Express.Multer.File[],
  @Req() req: IRequestAuth,
) {
  return this.productService.updateProduct(
    id,
    updateProductDto,
    files,
    req.user.id,
  );
}

  @Delete(':id')
  removeProduct(
    @Param('id') id: string) {
    return this.productService.removeProduct(id);
  }
}
