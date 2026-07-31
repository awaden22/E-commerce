
import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import mongoose, { HydratedDocument } from "mongoose";
import { User } from "./user.model";

import { Product } from "./Product.model";
import { orderEnums } from "src/common/enum/order.enum";
import { Coupon } from "./coupon.model";


@Schema({
    _id: false
})


export class OrderItem {
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: Product.name,
        required: true,
    })
    product!: mongoose.Types.ObjectId;

    @Prop({
        type: Number,
        required: true,
        min: 1,
        default: 1

    })
    quantity!: number;


    @Prop({
        type: Number,
        required: true,
        min: 0,
    })
    priceSnapShot!: number;



}

@Schema({

    timestamps: true
})

export class Order {
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: User.name,
        required: true,

    })
    user!: mongoose.Types.ObjectId;

    @Prop({
        type: [OrderItem],
        required: true,
        default: []

    })
    items!: OrderItem[];


    @Prop({
        type: Number,
        required: true
    })
    subPrice!: number;

    @Prop({
        type: Number,
        default: 0
    })
    discountAmount!: number;

    @Prop({
        type: Number,
        required: true
    })
    finalPrice!: number;

    @Prop({
        type: String,
        enum: Object.values(orderEnums),
        default: orderEnums.Pendind
    })
    status!: string

    @Prop({
        type: mongoose.Schema.Types.ObjectId,

        ref: Coupon.name
    })
    appliedCoupon!: string

    @Prop({
        type: String,
        required: true
    })
    shippingAddress!: string



}

const orderSchema = SchemaFactory.createForClass(Order);
export type OrderDocument = HydratedDocument<Order>

export const OrderModel = MongooseModule.forFeature([
    {
        name: Order.name,
        schema: orderSchema,
    },
]);
