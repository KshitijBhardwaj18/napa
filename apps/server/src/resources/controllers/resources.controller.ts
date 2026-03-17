import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccountContextGuard } from 'src/auth/guards/account-context.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { CrudService } from '../services/crud.service';

@Controller('resources')
@ApiTags('Resources')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AccountContextGuard, PermissionsGuard)
export class ResourcesController {
  constructor(private readonly crudService: CrudService) {}

  @Get()
  @ApiOperation({ summary: 'Get all resources' })
  async getResources() {
    return this.crudService.getAllResources();
  }
}
