import { CategoryModel } from 'src/models/Category.model';
import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { S3BuketService } from 'src/common/service/s3.service';



@Module({
  imports:[CategoryModel],
  controllers: [UserController],
  providers: [UserService,S3BuketService],
})
export class UserModule {}
