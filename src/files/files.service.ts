import { Injectable } from '@nestjs/common';
import { readdirSync } from 'fs';

@Injectable()
export class FilesService {
  private readonly directoryPath = '/home/sftpuser/';

  listFiles(): string[] {
    return readdirSync(this.directoryPath);
  }
}
