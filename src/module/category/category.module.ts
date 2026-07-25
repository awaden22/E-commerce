import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { CategoryModel } from 'src/models/Category.model';
import { S3BuketService } from 'src/common/service/s3.service';
import userModel from 'src/models/user.model';


@Module({
  imports:[CategoryModel,userModel],
  controllers: [CategoryController],
  providers: [CategoryService,S3BuketService],
})
export class CategoryModule {}
