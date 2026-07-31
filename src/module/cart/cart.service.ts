
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AddToCartDto } from './dto/create-cart.dto';
import { InjectModel } from '@nestjs/mongoose';

import mongoose, { Model } from 'mongoose';
import { Product, ProductDocument } from 'src/models/Product.model';
import { Cart, CartDocument } from 'src/models/Cart.model';

@Injectable()
export class CartService {

  constructor(
    @InjectModel(Cart.name) private readonly cartModel: Model<CartDocument>,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>



  ) { }


  private recaluatePrice(cart: CartDocument) {
    let price = 0
    for (const item of cart.items) {
      item.subTotal = item.quantity * item.pricePerUnit
      price += item.subTotal
    }
    cart.totalPrice = price
  }


  async addToCart(createCartDto: AddToCartDto, userId: string) {

    const { productId, quantity } = createCartDto

    const product = await this.productModel.findById(productId)

    if (!product) {
      throw new NotFoundException("product not found")
    }

    if (product.stock < quantity) {
      throw new BadRequestException("quantity is greater than stock ")
    }

    let cart = await this.cartModel.findOne({
      user: userId
    })

    if (!cart) {
      cart = new this.cartModel({
        user: userId,
        items: [],
        totalPrice: 0
      })
    }
    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() == productId
    )

    if (existingItemIndex > -1) {
      const targetNewQaunity = cart.items[existingItemIndex].quantity + quantity
      if (product.stock < targetNewQaunity) {
        throw new BadRequestException("not enough stock availale")
      }
      cart.items[existingItemIndex].quantity = targetNewQaunity;
    }
    else {
      cart.items.push({
        product: new mongoose.Types.ObjectId(productId),
        quantity,
        pricePerUnit: product.price,
        subTotal: product.price * quantity
      })
    }
    this.recaluatePrice(cart)
    return (await cart.save()).populate("items.product")
  }

  async getCart(userId: string) {

    let cart = await this.cartModel.findById({
      user: userId
    }).populate("items.product")
    if (!cart) {
      cart = new this.cartModel({
        items: [],
        totalPrice: 0,
        user: userId
      })
    }

    return cart
  }

  async removeCart(userId: string, productId: string) {
    const cart = await this.cartModel.findOne({
      user: userId
    })
    if (!cart) {
      throw new NotFoundException("cart not found")
    }
    cart.items = cart.items.filter((item) =>
      item.product.toString() !== productId
    )
    this.recaluatePrice(cart)
    return (await cart.save()).populate("items.product")
  }

















}

// findAll() {
//   return `This action returns all cart`;
// }

// findOne(id: number) {
//   return `This action returns a #${id} cart`;
// }

// update(id: number, updateCartDto: UpdateCartDto) {
//   return `This action updates a #${id} cart`;
// }

// remove(id: number) {
//   return `This action removes a #${id} cart`;
// }

