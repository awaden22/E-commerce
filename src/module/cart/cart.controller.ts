import { Controller, Post, Body, UseGuards, Req, Get, Patch, Param } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/create-cart.dto';
// import { UpdateCartDto } from './dto/update-cart.dto';
import { AuthGuard } from 'src/common/guards/authentication.guard';
import type { IRequestAuth } from 'src/common/interface/request.interface';






@UseGuards(AuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  
 @Post("add")
async create(
  @Body() createCartDto: AddToCartDto,
   @Req() req: IRequestAuth
) {
  console.log(createCartDto);
  return this.cartService.addToCart(createCartDto, req.user._id.toString());
}

  @Get()
  getCart(
     @Req() req: IRequestAuth
  ) {
    return this.cartService.getCart(req.user.id);
  }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.cartService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateCartDto: UpdateCartDto) {
  //   return this.cartService.update(+id, updateCartDto);
  // }

  @Patch('item/:productId')
  removeCart(
     @Req() req: IRequestAuth,
    @Param('productId') productId: string) {
    return this.cartService.removeCart(req.user.id,productId);
  }
}
