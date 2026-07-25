import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import mongoose, { HydratedDocument } from "mongoose";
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
export class Category {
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
    type: Boolean,
    default: true,
})
isActive!: boolean;

    @Prop({
        type: String,
        required: true,
    })
    image!: string;

    @Prop({
        type: mongoose.Schema.Types.ObjectId,
        ref: User.name,
        required: true,
    })
    createdBy!: mongoose.Types.ObjectId;
}

const categorySchema = SchemaFactory.createForClass(Category);
export type CategoryDocument = HydratedDocument<Category>

export const CategoryModel = MongooseModule.forFeature([
    {
        name: Category.name,
        schema: categorySchema,
    },
]);
categorySchema.post("findOneAndUpdate", async function (doc) {
  if (!doc || doc.isActive) return;

  const BrandModel = this.model.db.model("Brand");

  const brands = await BrandModel.find({
    categoryIds: doc._id,
    isActive: true,
  });

  for (const brand of brands) {
    await BrandModel.findByIdAndUpdate(
      brand._id,
      { isActive: false },
      { returnDocument: "after" },
    );
  }
});