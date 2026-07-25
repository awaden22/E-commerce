import slugify from "slugify";
import { S3BuketService } from 'src/common/service/s3.service';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument } from 'src/models/Product.model';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from 'src/models/Category.model';
import { Brand, BrandDocument } from 'src/models/Brand.model';


@Injectable()
export class ProductService {
  constructor(
    private readonly S3BuketService: S3BuketService,
    @InjectModel(Product.name) private readonly productModel: Model<ProductDocument>,
    @InjectModel(Category.name) private readonly categoryModel: Model<CategoryDocument>,
    @InjectModel(Brand.name) private readonly brandModel: Model<BrandDocument>

  ) { }
  async createProduct(createProductDto: CreateProductDto, file: Express.Multer.File[], userId: string) {
    if (!file || file.length == 0) {
      throw new BadRequestException("image is required")
    }

    const existingProduct = await this.productModel.findOne({
      name: createProductDto.name
    })

    if (existingProduct) {
      throw new BadRequestException("product name already exist")
    }


    const category = await this.categoryModel.findOne({
      _id: createProductDto.categoryId,
      isActive: true
    })

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    const brand = await this.brandModel.findOne({
      _id: createProductDto.brandId,
      isActive: true
    })


    if (!brand) {
      throw new NotFoundException("brand not found");
    }



    const belongs = brand.categoryIds.find(
      (id) => id.equals(createProductDto.categoryId),
    );



    if (!belongs) {
      throw new BadRequestException("Brand does not belong to this category");
    }

    const slug = slugify(createProductDto.name, {
      lower: true
    })

    const imagesProduct = await this.S3BuketService.uploadfiles({
      files: file,
      path: `product/${userId}`
    })


    return await this.productModel.create({
      ...createProductDto,
      slug,
      images: imagesProduct,
      createdBy: userId
    })
  }

  async findAllProduct() {

    const products = await this.productModel.find({

      isActive: true
    })
    if (products.length == 0) {
      throw new NotFoundException("product not found")
    }
    return products

  }

  async findOneProduct(id: string) {
    const product = await this.productModel.findOne({
      _id: id,
      isActive: true
    })
    if (!product) {
      throw new NotFoundException("product not found")
    }
    return product

  }

  async updateProduct(
    idProduct: string,
    updateProductDto: UpdateProductDto,
    files: Express.Multer.File[],
    userId: string,
  ) {
    const product = await this.productModel.findById(idProduct);

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    // Check name



    if (updateProductDto.name) {
      const existingProduct = await this.productModel.findOne({
        name: updateProductDto.name,
        _id: { $ne: idProduct },
      });

      if (existingProduct) {
        throw new BadRequestException("Product name already exists");
      }

      console.log(existingProduct);
      updateProductDto["slug"] = slugify(updateProductDto.name, {
        lower: true,
      });
    }

    let brand: BrandDocument | null = null;

    // Check category
    if (updateProductDto.categoryId) {
      const category = await this.categoryModel.findOne({
        _id: updateProductDto.categoryId,
        isActive: true,
      });

      if (!category) {
        throw new NotFoundException("Category not found");
      }
    }

    // Check brand
    if (updateProductDto.brandId) {
      brand = await this.brandModel.findOne({
        _id: updateProductDto.brandId,
        isActive: true,
      });

      if (!brand) {
        throw new NotFoundException("Brand not found");
      }
    }

    // لو الاتنين اتبعتوا
    if (updateProductDto.categoryId && brand) {

      const belongs = brand.categoryIds.find(
        (id) => id.equals(updateProductDto.categoryId),
      );

      if (!belongs) {
        throw new BadRequestException(
          "Brand does not belong to this category",
        );
      }
    }

    // Images
    if (files && files.length > 0) {
      await this.S3BuketService.deleteFile(
        product.images.map((img) => ({ key: img })),
      );

      const images = await this.S3BuketService.uploadfiles({
        files,
        path: `product/${userId}`,
      });

      updateProductDto["images"] = images;
    }
    console.log("DTO:", updateProductDto);
    console.log("ID:", idProduct);

    const updated = await this.productModel.findByIdAndUpdate(
      idProduct,
      updateProductDto,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    console.log(updated);

    return updated;
  }

  async removeProduct(id: string) {
   const product = await this.productModel.findByIdAndUpdate(
      id,
      {
        isActive: false,
      },
      {
        new: true,
      },
    );
      if (!product) {
    throw new NotFoundException("Product not found");
  }


    return {
      message: "Product deactivated successfully",
    };
  }
}
