import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import mongoose from "mongoose"
import slugify from "slugify"
import { Category } from "./Category.model"



export interface ISubCategory {
    name: string
    slug: string
    image: string
    isActive: boolean
    categoryId: string
}


@Schema({
    timestamps: true,
    toJSON: {
        virtuals: true
    },
    toObject: {
        virtuals: true
    },
    strictQuery: true
})
export class SubCategory implements ISubCategory {
    @Prop({
        type: String,
        unique: true,
        required: true
    })
    name!: string
    @Prop({
        type: String,
        unique: true,
        set: function (this: SubCategory) {

            const slug = slugify(this.name)
            return slug
        }
    })
    slug!: string
    @Prop({
        type: String,
    })
    image!: string
    @Prop({
        type: String,
        default: true
    })
    isActive!: boolean
    @Prop({
        type:mongoose.Types.ObjectId,
        ref:Category.name,
        required:true
    })
    categoryId!: string
}
const SubCategorySchema = SchemaFactory.createForClass(SubCategory)


export const SubCategoryModel = MongooseModule.forFeature([
    { name: SubCategory.name, schema: SubCategorySchema }
])