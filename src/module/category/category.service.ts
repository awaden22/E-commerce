import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { InjectModel } from "@nestjs/mongoose";
import { Category, CategoryDocument, } from "src/models/Category.model";
import { Model } from "mongoose";
import { S3BuketService } from "src/common/service/s3.service";
import slugify from "slugify";
import { UpdateCategoryDto } from "./dto/update-category.dto";



@Injectable()
export class CategoryService {
    constructor(
        @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
        private readonly s3BuketService: S3BuketService
    ) { }

    async createCategory(data: CreateCategoryDto, file: Express.Multer.File, userId: string) {
        const category = await this.categoryModel.findOne({
            name: data.name
        })

        if (category) {
            throw new BadRequestException("Category already exists");
        }

        const slug = slugify(data.name, {
            lower: true,
        })

        if (!file) {
            throw new BadRequestException("Category image is required");
        }

        const logo = await this.s3BuketService.upload({
            file,
            path: `category/${userId}`
        })

        return await this.categoryModel.create({
            ...data,
            slug,
            image: logo,
            createdBy: userId
        })



    }

    async getAllCategory() {
        const allCategory = await this.categoryModel.find({
            isActive: true
        }).populate("createdBy", "userName email")
        return allCategory
    }

    async getCategory(id: string) {
        const category = await this.categoryModel.findOne({
            _id: id,
            isActive: true
        })

        if (!category) {
            throw new NotFoundException("Category not found")
        }

        return category

    }

    async deleteCategory(id: string) {
        const category = await this.categoryModel.findByIdAndUpdate(
            id,
            { isActive: false },
            { returnDocument: "after" },
        );

        if (!category) {
            throw new NotFoundException("Category not found");
        }

        return {
            message: "Category deactivated successfully",
        };
    }

    async updateCategory(
        id: string,
        data: UpdateCategoryDto,
        file: Express.Multer.File,
        userId: string,
    ) {
        const category = await this.categoryModel.findById(id);

        if (!category) {
            throw new NotFoundException("Category not found");
        }

        const updateData: Partial<Category> = {
            ...data,
        };

        if (data.name) {
            const nameUnique = await this.categoryModel.findOne({
                name: data.name,
                _id: { $ne: id },
            });

            if (nameUnique) {
                throw new BadRequestException("Category name already exists");
            }

            updateData.slug = slugify(data.name, {
                lower: true,
            });
        }


        if (file) {

            await this.s3BuketService.deleteFile([
                {
                    key: category.image,
                },
            ]);


            const logo = await this.s3BuketService.upload({
                file,
                path: `category/${userId}`,
            });

            updateData.image = logo;
        }

        return await this.categoryModel.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true,
            },
        );
    }

}
