import { Module } from '@nestjs/common';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { ReviewModel } from 'src/models/Review.model';
import { ProductModel } from 'src/models/Product.model';

@Module({
  imports:[ReviewModel,ProductModel],
  controllers: [ReviewController],
  providers: [ReviewService],
})
export class ReviewModule {}
