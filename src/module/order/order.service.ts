import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument } from 'src/models/Product.model';
import { Model } from 'mongoose';
import { Cart, CartDocument } from 'src/models/Cart.model';
import { Order, OrderDocument, OrderItem } from 'src/models/Order.model';
import { Coupon, CouponDocument } from 'src/models/coupon.model';
import { orderEnums } from 'src/common/enum/order.enum';


@Injectable()
export class OrderService {

  constructor(

    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Cart.name) private readonly cartModel: Model<CartDocument>,
    @InjectModel(Order.name) private readonly OrderModel: Model<OrderDocument>,
    @InjectModel(Coupon.name) private readonly couponModel: Model<CouponDocument>

  ) { }

  async createOrder(createOrderDto: CreateOrderDto, userId: string) {

    const cart = await this.cartModel.findOne({
      user: userId
    })

    if (!cart || cart.items.length === 0) {
      throw new NotFoundException("cart not found")
    }

    const orderItem: OrderItem[] = [];
    let calculatedSubTotal: number = 0;


    for (const item of cart.items) {

      const dbProduct = await this.productModel.findById(item.product)

      if (!dbProduct) {
        throw new NotFoundException("product not found")
      }

      if (dbProduct.stock < item.quantity) {
        throw new BadRequestException("quanity is greater than stock")
      }

      calculatedSubTotal += item.quantity * dbProduct.price
      orderItem.push({
        product: item.product,
        quantity: item.quantity,
        priceSnapShot: dbProduct.price
      })

    }

    let discountAmount = 0;
    let coupon: CouponDocument | null = null;
    let finalPrice = calculatedSubTotal 

    if (createOrderDto.couponCode) {
      coupon = await this.couponModel.findOne({
        code: createOrderDto.couponCode
      })
      if (!coupon) {
        throw new NotFoundException("coupon not found")
      }
      if (new Date() > coupon.expireDate) {
        throw new NotFoundException("coupon is expire")
      }
      if (coupon.maxUsers <= coupon.usedCount) {
        throw new NotFoundException("coupon has reached max used")
      }
      if (coupon.usedBy.some(id => id.toString() === userId)) {
        throw new BadRequestException("you used coupon before");
      }

      discountAmount = (calculatedSubTotal * Number(coupon.discountPercentage)) / 100
       finalPrice = calculatedSubTotal - discountAmount
    }
      for (const item of orderItem) {

        await this.productModel.findByIdAndUpdate(item.product, {
          $inc: {
            stock: -item.quantity
          }
        })
      }
        if (coupon) {
          await this.couponModel.findByIdAndUpdate(coupon._id, {
            $inc: {
              usedCount: 1
            },
            $addToSet: {
              usedBy: userId
            }
          })
        }
      

      const order = new this.OrderModel({
        user: userId,
        items: orderItem,
        subPrice: calculatedSubTotal,
        discountAmount,
        finalPrice,
        status: orderEnums.Pendind,
        appliedCoupon: coupon?._id,
        shippingAddress: createOrderDto.shippingAddress

      })
      await order.save()
      cart.items = []
      cart.totalPrice = 0
      await cart.save()
      return order

    }
  }

