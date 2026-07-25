import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { CategoryModel } from 'src/models/Category.model';
import { BrandModel } from 'src/models/Brand.model';
import { ProductModel } from 'src/models/Product.model';
import { S3BuketService } from 'src/common/service/s3.service';

@Module({
  imports:[CategoryModel,BrandModel,ProductModel],
  controllers: [ProductController],
  providers: [ProductService,S3BuketService],
})
export class ProductModule {}
