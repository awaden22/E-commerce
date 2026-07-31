import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { CartModel } from 'src/models/Cart.model';
import { ProductModel } from 'src/models/Product.model';

@Module({
  imports:[CartModel,ProductModel],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}
