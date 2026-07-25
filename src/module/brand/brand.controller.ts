import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, Req, UseGuards } from '@nestjs/common';
import { BrandService } from './brand.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { FileInterceptor } from '@nestjs/platform-express';

import type { IRequestAuth } from 'src/common/interface/request.interface';
import { AuthGuard } from 'src/common/guards/authentication.guard';

@Controller('brand')
@UseGuards(AuthGuard)
export class BrandController {
  constructor(private readonly brandService: BrandService) { }

  @Post("create")

  @UseInterceptors(FileInterceptor('image'))
  create(
    @Body() createBrandDto: CreateBrandDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: IRequestAuth


  ) {
    return this.brandService.createBrand(createBrandDto, file, req.user.id);
  }

  @Get("all")
  getAllBrands() {
    return this.brandService.getAllBrands();
  }

  @Get(':id')
  getBrand(@Param('id') id: string) {
    return this.brandService.getBrand(id);
  }

  @Patch(":id")
@UseInterceptors(FileInterceptor("image"))
updateBrand(
  @Param("id") id: string,
  @Body() updateBrandDto: UpdateBrandDto,
  @UploadedFile() file: Express.Multer.File,
  @Req() req: IRequestAuth,
) {
  return this.brandService.updateBrand(
    id,
    updateBrandDto,
    file,
    req.user.id,
  );
}

  @Delete(':id')
  deleteBrand(
    @Param('id') id: string) {
    return this.brandService.deleteBrand(id);
  }
}
