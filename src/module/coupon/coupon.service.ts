import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Coupon, CouponDocument } from 'src/models/coupon.model';
import { Model } from 'mongoose';
import { ValidateCouponDto } from './dto/validte-coupon.dto';

@Injectable()
export class CouponService {
  constructor(@InjectModel(Coupon.name) private readonly couponModel: Model<CouponDocument>) { }

  async createCoupon(createCouponDto: CreateCouponDto, adminId: string) {
    const couponExist = await this.couponModel.findOne({
      code: createCouponDto.code
    })
    if (couponExist) {
     throw new BadRequestException("Coupon already exists");
    }
    const coupon = new this.couponModel({
      ...createCouponDto,
      createdBy: adminId
    })

    return (await coupon.save())

  }

  async findAll() {

    return await this.couponModel.find().populate("createdBy", 'userName email')

  }

  async update(id: string, updateCouponDto: UpdateCouponDto) {

    const updateCoupon = await this.couponModel.findByIdAndUpdate(
      id,
      updateCouponDto
      , { new: true })
    if (!updateCoupon) {
      throw new NotFoundException("coupon not found")
    }
    return updateCoupon


  }

  async validationCode(validateCouponDto: ValidateCouponDto, userId: string) {
    const coupon = await this.couponModel.findOne({
      code: validateCouponDto.code
    })
    if(!coupon){
 
      throw new NotFoundException("coupon not found")
    }

    if(new Date() > coupon.expireDate){
      throw new BadRequestException("coupon is expired")
    }
    if(coupon.usedCount >= coupon.maxUsers){
       throw new BadRequestException("this coupon has reached maxium used")
    }
    const hasUsed = coupon.usedBy.some(
  id => id.toString() === userId
);

if (hasUsed) {
  throw new BadRequestException("User has already used this coupon");
}
    return coupon
  }

  async removeCoupon(id:string){
   const codeCoupon = await this.couponModel.findByIdAndDelete(id)
    if(!codeCoupon){
      throw new NotFoundException("coupon code not found")
    }
    return {
      message:"coupon code deleted successfully"
    }
  }


}
