import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';

import { AuthGuard } from 'src/common/guards/authentication.guard';
import type{ IRequestAuth } from 'src/common/interface/request.interface';

@Controller('order')
@UseGuards(AuthGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto,
  @Req()req:IRequestAuth
) {
    return this.orderService.createOrder(createOrderDto,req.user.id);
  }


  }



