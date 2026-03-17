import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminAdminUsersService } from '../services/admin-users.service';
import { AdminAdminUsersQueryDto } from '../dto/admin-users-query.dto';
import { CreateAdminDto, UpdateAdminDto } from '../dto/create-admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../auth/guards/admin.guard';
import { CurrentAdmin } from '../../auth/decorators/current-admin.decorator';
import { RequestAdmin } from '../../auth/dto/request-admin.dto';

@Controller('admin/admin-users')
@ApiTags('Admin Users - Admin')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AdminAdminUsersController {
  constructor(private readonly adminAdminUsersService: AdminAdminUsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all admin users with pagination' })
  async findAllAdminUsers(@Query() query: AdminAdminUsersQueryDto) {
    return this.adminAdminUsersService.findAllAdminUsers(query);
  }

  @Post('create')
  @ApiOperation({ summary: 'Create a new admin user' })
  async createAdminUser(@Body() dto: CreateAdminDto, @CurrentAdmin() admin: RequestAdmin) {
    return this.adminAdminUsersService.createAdminUser(dto, admin);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update admin user details' })
  async updateAdminUser(@Param('id') id: string, @Body() dto: UpdateAdminDto, @CurrentAdmin() admin: RequestAdmin) {
    return this.adminAdminUsersService.updateAdminUser(id, dto, admin);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an admin user' })
  async deleteAdminUser(@Param('id') id: string, @CurrentAdmin() admin: RequestAdmin) {
    return this.adminAdminUsersService.deleteAdminUser(id, admin);
  }
}
