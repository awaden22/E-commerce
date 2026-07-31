
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { InjectModel } from '@nestjs/mongoose';

import { Model } from 'mongoose';
import { Product, ProductDocument } from 'src/models/Product.model';
import { Review, ReviewDocument } from 'src/models/Review.model';

@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review.name) private readonly reviewModel: Model<ReviewDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>
  ) { }
  async createReview(createReviewDto: CreateReviewDto, userId: string) {


    const product = await this.productModel.findOne({
      _id: createReviewDto.product
    })

    if (!product) {
      throw new NotFoundException("product not found")
    }

    const alreadyExistReview = await this.reviewModel.findOne({
      product: createReviewDto.product,
      user: userId
    })

    if (!alreadyExistReview) {
      throw new NotFoundException("review already exist")
    }

    const review = new this.reviewModel({
      ...createReviewDto,
      user: userId,



    })
    return (await review.save()).populate('user', 'userName email')
  }

  async findByProduct(productId: string) {

    return this.reviewModel.find({
      product: productId,
    }).populate('user', 'userName,email').sort({ createdAt: -1 })
  }

  async updateReview(reviewId: string, updateReviewDto: UpdateReviewDto, userId: string) {
    const review = await this.reviewModel.findOne({
      _id: reviewId,
      user: userId
    })
    if (!review) {
      throw new NotFoundException("review not found")
    }

    if (updateReviewDto.comment) review.comments = updateReviewDto.comment
    if (updateReviewDto.rating) review.rating = updateReviewDto.rating
    return (await review.save()).populate('user', 'userName email')


  }

  async deleteReview(reviewId: string, userId: string) {
    const result = await this.reviewModel.deleteOne({
      _id: reviewId,
      user: userId
    })
    if (!result) {
      throw new NotFoundException("review not found")
    }
    return ({
      message: "Review deleted successfully"
    })
  }
}
