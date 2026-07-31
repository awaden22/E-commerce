import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import mongoose, { HydratedDocument } from "mongoose";
import { User } from "./user.model";



@Schema({

    timestamps: true
})

export class Coupon {
    @Prop({
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    })
    code!: string

    @Prop({
        type: Number,
        required: true,
        min: 1,
        max: 100
    })
    discountPercentage!: number

    @Prop({
        type: Date,
        required: true,
    })
    expireDate!: Date

    @Prop({
        type: Number,
        required: true,
        min: 1
    })
    maxUsers!: number

    @Prop({
        type: Number,
        min: 0,
        default: 0
    })
    usedCount!: number

    @Prop({
        type: [{
            type: mongoose.Schema.Types.ObjectId, ref: User.name,

        }],
        default: []
    })
    usedBy!: mongoose.Types.ObjectId[];

    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    })
    createdBy!: mongoose.Types.ObjectId;
}

const couponSchema = SchemaFactory.createForClass(Coupon);
export type CouponDocument = HydratedDocument<Coupon>
export const CouponModel = MongooseModule.forFeature([
    {
        name: Coupon.name,
        schema: couponSchema,
    },
]);
