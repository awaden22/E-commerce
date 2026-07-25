import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { HydratedDocument } from "mongoose";

import { Category } from "./Category.model";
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
export class Brand  {
  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  name!: string;

  @Prop({
  type: String,
  required: true,
  unique: true,
})
slug!: string;


  @Prop({
    type: String,
    required: true,
  })
  image!: string;

  @Prop({
    type: [mongoose.Schema.Types.ObjectId],
    ref: Category.name,
    required: true,
  })
  categoryIds!: mongoose.Types.ObjectId[];

  @Prop({
    type:Boolean,
    default:true
  })
  isActive!:boolean

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: User.name,
    required: true,
  })
  createdBy!: mongoose.Types.ObjectId;
}

const BrandSchema = SchemaFactory.createForClass(Brand);

export type BrandDocument = HydratedDocument<Brand>

export const BrandModel = MongooseModule.forFeature([
  {
    name: Brand.name,
    schema: BrandSchema,
  },
]);
BrandSchema.post("findOneAndUpdate", async function (doc) {
  if (!doc || doc.isActive) return;

  const ProductModel = this.model.db.model("Product");

  const products = await ProductModel.find({
    brandId: doc._id,
    isActive: true,
  });

  for (const product of products) {
    await ProductModel.findByIdAndUpdate(
      product._id,
      { isActive: false },
      { returnDocument: "after" },
    );
  }
});