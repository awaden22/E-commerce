import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import slugify from "slugify";
import { S3BuketService } from "src/common/service/s3.service";
import { Brand, BrandDocument } from "src/models/Brand.model";
import { Category, CategoryDocument } from "src/models/Category.model";
import { CreateBrandDto } from "./dto/create-brand.dto";
import { UpdateBrandDto } from "./dto/update-brand.dto";

@Injectable()
export class BrandService {
  constructor(
    @InjectModel(Brand.name)
    private readonly brandModel: Model<BrandDocument>,

    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,

    private readonly s3BuketService: S3BuketService,
  ) { }

  async createBrand(
    data: CreateBrandDto,
    file: Express.Multer.File,
    userId: string,
  ) {
    if (!file) {
      throw new BadRequestException("Brand image is required");
    }

    const brand = await this.brandModel.findOne({
      name: data.name,
    });

    if (brand) {
      throw new BadRequestException("Brand name already exists");
    }

    const categories = await this.categoryModel.find({
      _id: {
        $in: data.categoryIds
      },
      isActive: true
    })

    if (categories.length !== data.categoryIds.length) {
      throw new NotFoundException("One or more categories not found");
    }

    const slug = slugify(data.name, {
      lower: true,
    });

    const logo = await this.s3BuketService.upload({
      file,
      path: `brand/${userId}`,
    });

    return await this.brandModel.create({
      ...data,
      slug,
      image: logo,
      createdBy: userId,
    });
  }

  async getAllBrands() {
    return await this.brandModel
      .find({
        isActive: true,
      })
      .populate("createdBy", "userName email")
      .populate("categoryIds", "name slug");
  }

  async getBrand(id: string) {
    const brand = await this.brandModel
      .findOne({
        _id: id,
        isActive: true,
      })
      .populate("createdBy", "userName email")
      .populate("categoryIds", "name slug");

    if (!brand) {
      throw new NotFoundException("Brand not found");
    }

    return brand;
  }

  async deleteBrand(id: string) {
    const brand = await this.brandModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { returnDocument: "after" },
    );

    if (!brand) {
      throw new NotFoundException("Brand not found");
    }

    return {
      message: "Brand deactivated successfully",
    };
  }

  async updateBrand(
    idBrand: string,
    data: UpdateBrandDto,
    file: Express.Multer.File,
    userId: string,
  ) {
    const brand = await this.brandModel.findById(idBrand);

    if (!brand) {
      throw new NotFoundException("Brand not found");
    }

    if (data.categoryIds) {
      const categories = await this.categoryModel.find({
        _id: {
          $in: data.categoryIds,
        },
           isActive: true,
      });

      if (categories.length !== data.categoryIds.length) {
        throw new NotFoundException("One or more categories not found");
      }
    }

    const updateData: any = {
      ...data,
    };

    if (data.name) {
      const nameUnique = await this.brandModel.findOne({
        name: data.name,
        _id: {
          $ne: idBrand,
        },
      });

      if (nameUnique) {
        throw new BadRequestException("Brand name already exists");
      }

      updateData.slug = slugify(data.name, {
        lower: true,
      });
    }

    if (file) {
      await this.s3BuketService.deleteFile([
        {
          key: brand.image,
        },
      ]);

      const logo = await this.s3BuketService.upload({
        file,
        path: `brand/${userId}`,
      });

      updateData.image = logo;
    }

    return await this.brandModel.findByIdAndUpdate(idBrand, updateData, {
      new: true,
      runValidators: true,
    });
  }

}