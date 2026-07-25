import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { S3BuketService } from 'src/common/service/s3.service';
import { CategoryModel } from 'src/models/Category.model';
import { BrandModel } from 'src/models/Brand.model';

@Module({
  imports:[CategoryModel,BrandModel],
  controllers: [BrandController],
  providers: [BrandService,S3BuketService],
})
export class BrandModule {}
