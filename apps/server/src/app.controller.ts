import { Controller, Get, Res } from '@nestjs/common';
import { AppService } from './app.service';
import { Public } from './auth/decorators/public.decorator';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { join } from 'path';
import { readFileSync } from 'fs';

@Controller()
@ApiTags('Health Check')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  @Public()
  @ApiOperation({
    summary: 'Health check',
  })
  healthCheck(): string {
    return this.appService.healthCheck();
  }
  @Get('logo')
  @Public()
  @ApiOperation({
    summary: 'Get logo',
  })
  getLogo(@Res() res: Response) {
    try {
      const filePath = join(__dirname, '..', 'public', 'logo.png');
      const file = readFileSync(filePath);
      res.setHeader('Content-Type', 'image/png');
      res.send(file);
    } catch {
      res.status(404).send('File not found');
    }
  }
}
