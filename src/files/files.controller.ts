import { Controller, Get, Param, Res, UseGuards } from '@nestjs/common';
import { FilesService } from './files.service';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { join } from 'path';

@Controller('files')
export class FilesController {
  constructor(private filesService: FilesService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get()
  getFiles() {
    return this.filesService.listFiles();
  }
  
  @UseGuards(AuthGuard('jwt'))
  @Get(':filename')
  downloadFile(@Param('filename') filename: string, @Res() res: Response) {
    const filePath = join('/home/stfpuser/', filename);
    return res.download(filePath); // forces browser to download
  }
}
