import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import mongoose, { HydratedDocument } from "mongoose";
import { User } from "./user.model";
import { Product } from "./Product.model";

@Schema({

    timestamps: true
})

export class Review {
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: User.name,
        required: true,
        unique: true
    })
    user!: mongoose.Types.ObjectId;
    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: Product.name,
        required: true,
        unique: true
    })
    product!: mongoose.Types.ObjectId;


    @Prop({
        type: Number,
        required: true,
        min: 1,
        max: 5,
    })
    rating!: number;


    @Prop({
        type: String,
        required: true,
        trim: true

    })

    comments!: string
}

const reviewSchema = SchemaFactory.createForClass(Review);
export type ReviewDocument = HydratedDocument<Review>

reviewSchema.index({user:1,product:1},{unique:true})

export const ReviewModel = MongooseModule.forFeature([
    {
        name: Review.name,
        schema: reviewSchema,
    },
]);
