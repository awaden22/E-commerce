import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import mongoose, { HydratedDocument } from "mongoose";
import { User } from "./user.model";
import { Product } from "./Product.model";


@Schema({
    _id: false
})


export class CartItem {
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
    pricePerUnit!: number;

    @Prop({
        type: Number,
        required: true,
        min: 0,
    })
    subTotal!: number;

}

@Schema({

    timestamps: true
})

export class Cart {
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: User.name,
        required: true,
        unique:true
    })
    user!: mongoose.Types.ObjectId;

    @Prop({
        type: [CartItem],
        default: []

    })
    items!: CartItem[];


    @Prop({
        type: Number,
        default: 0,
        min: 0,
    })
    totalPrice!: number;



}

const cartSchema = SchemaFactory.createForClass(Cart);
export type CartDocument = HydratedDocument<Cart>

export const CartModel = MongooseModule.forFeature([
    {
        name: Cart.name,
        schema: cartSchema,
    },
]);
