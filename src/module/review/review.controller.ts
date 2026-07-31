import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import type { IRequestAuth } from 'src/common/interface/request.interface';
import { AuthGuard } from 'src/common/guards/authentication.guard';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) { }

  @Post()
  @UseGuards(AuthGuard)
  createReview(@Body() createReviewDto: CreateReviewDto,
    @Req() req: IRequestAuth
  ) {
    return this.reviewService.createReview(createReviewDto, req.user.id);
  }


  @Get(':id')
  findOne(@Param('id') productId: string) {
    return this.reviewService.findByProduct(productId);
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  update(@Param('id') productId: string, @Body() updateReviewDto: UpdateReviewDto,
    @Req() req: IRequestAuth
  ) {
    return this.reviewService.updateReview(productId, updateReviewDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)

  deleteReview(@Param('id') productId: string,
    @Req() req: IRequestAuth
  ) {
    return this.reviewService.deleteReview(productId, req.user.id);
  }
}
