import { Injectable } from '@nestjs/common';
import { readdirSync } from 'fs';

@Injectable()
export class FilesService {
  private readonly directoryPath = '/home/stfpuser/';

  listFiles(): string[] {
    return readdirSync(this.directoryPath);
  }
}
