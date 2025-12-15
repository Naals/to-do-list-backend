import { IsArray, IsString } from 'class-validator';

export class UpdateOrderDto {
  constructor(ids: string[]) {
    this.ids = ids;
  }

  @IsArray()
  @IsString({each: true})
  ids: string[]
}