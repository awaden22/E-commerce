import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { HydratedDocument } from "mongoose";

import { Category } from "./Category.model";


import { Brand } from "./Brand.model";
import { User } from "./user.model";



@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
  },
  toObject: {
    virtuals: true,
  },
  strictQuery: true,
})
export class Product {
  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  name!: string;

  @Prop({
    type: [String],
    required: true,
  })
  images!: string[];

  @Prop({
    type: Number,
    required: true,
  })
  price!: number;

@Prop({
  type: String,
  required: true,
  unique: true,
})
slug!: string;

@Prop({
  type: Boolean,
  default: true,
})
isActive!: boolean;

  
  @Prop({
    type: Number,
    required: true,
  })
  stock!: number;

  @Prop({
    type: String,
  })
  overview?: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: Category.name,
    required: true,
  })
  categoryId!: mongoose.Types.ObjectId;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: Brand.name,
    required: true,
  })
  brandId!: mongoose.Types.ObjectId;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  createdBy!: mongoose.Types.ObjectId;
}

const ProductSchema = SchemaFactory.createForClass(Product);

export type ProductDocument = HydratedDocument<Product>

export const ProductModel = MongooseModule.forFeature([
  {
    name: Product.name,
    schema: ProductSchema,
  },
]);