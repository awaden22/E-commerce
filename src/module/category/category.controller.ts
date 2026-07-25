import { Body, Controller, Post, Req, UploadedFile, UseInterceptors, UseGuards, Get, Param, Patch, Delete } from "@nestjs/common";
import { CategoryService } from "./category.service";
import { CreateCategoryDto } from "./dto/create-category.dto";

import { AuthGuard } from "src/common/guards/authentication.guard";
import { FileInterceptor } from "@nestjs/platform-express";
import type{ IRequestAuth } from "src/common/interface/request.interface";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@UseGuards(AuthGuard)
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService
    
  ) {}



@Post("create")

@UseInterceptors(FileInterceptor('image'))
async createCategory(
  @Body() data: CreateCategoryDto,
  @UploadedFile() file: Express.Multer.File,
  @Req()req: IRequestAuth
) {
  
  return this.categoryService.createCategory(data, file,req.user._id.toString());
}

@Get("all")
async getAllCategory(){
  return await this.categoryService.getAllCategory()
}


@Get(":id")
async getCategory(@Param("id") id: string) {
    return this.categoryService.getCategory(id);
}

@Delete(":id")
async deleteCategory(@Param("id") id: string) {
    return this.categoryService.deleteCategory(id);
}

@Patch(":id")
@UseInterceptors(FileInterceptor("image"))
async updateCategory(
  @Param("id") id: string,
  @Body() data: UpdateCategoryDto,
  @UploadedFile() file: Express.Multer.File,
  @Req() req: IRequestAuth,
) {
  return this.categoryService.updateCategory(
    id,
    data,
    file,
    req.user._id.toString(),
  );
}




}
