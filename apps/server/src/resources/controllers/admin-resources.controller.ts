import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminGuard } from 'src/auth/guards/admin.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { CreateResourceDto, UpdateResourceDto } from '../dto/create-resource.dto';
import { CrudService } from '../services/crud.service';
import { CurrentAdmin } from 'src/auth/decorators/current-admin.decorator';
import { RequestAdmin } from 'src/auth/dto/request-admin.dto';

@Controller('admin/resources')
@ApiTags('Resources - Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminResourcesController {
  constructor(private readonly crudService: CrudService) {}

  @Get()
  @ApiOperation({ summary: 'Get all resources for admin' })
  async getResources() {
    return this.crudService.getAllResources();
  }

  @Post()
  @ApiOperation({ summary: 'Create a resource by admin' })
  @UseInterceptors(FileInterceptor('image'))
  async createResource(
    @Body() dto: CreateResourceDto,
    @UploadedFile() image: Express.Multer.File | undefined,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    return this.crudService.createResource(dto, admin, image);
  }

  @Patch(':resourceId')
  @ApiOperation({ summary: 'Update a resource by admin' })
  @UseInterceptors(FileInterceptor('image'))
  async updateResource(
    @Param('resourceId') resourceId: string,
    @Body() dto: UpdateResourceDto,
    @UploadedFile() image: Express.Multer.File | undefined,
    @CurrentAdmin() admin: RequestAdmin
  ) {
    return this.crudService.updateResource(resourceId, dto, admin, image);
  }

  @Delete(':resourceId')
  @ApiOperation({ summary: 'Delete a resource by admin' })
  async deleteResource(@Param('resourceId') resourceId: string, @CurrentAdmin() admin: RequestAdmin) {
    return this.crudService.deleteResource(resourceId, admin);
  }
}
