import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import type { IRequestAuth } from 'src/common/interface/request.interface';
import { AuthGuard } from 'src/common/guards/authentication.guard';
import { ValidateCouponDto } from './dto/validte-coupon.dto';

@Controller('coupon')
@UseGuards(AuthGuard)
export class CouponController {
  constructor(private readonly couponService: CouponService) { }

  @Post()
  createCoupon(@Body() createCouponDto: CreateCouponDto,
    @Req() req: IRequestAuth
  ) {
    return this.couponService.createCoupon(createCouponDto, req.user.id);
  }

  @Post("validate")
  validateCoupon(@Body() code:ValidateCouponDto,
    @Req() req: IRequestAuth
  ) {
    return this.couponService.validationCode(code, req.user.id);
  }

  @Get()
  findAll() {
    return this.couponService.findAll();
  }


  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCouponDto: UpdateCouponDto) {
    return this.couponService.update(id, updateCouponDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.couponService.removeCoupon(id);
  }
}
