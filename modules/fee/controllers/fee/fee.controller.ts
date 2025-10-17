import { Body, Controller, Param, Post, Put } from '@nestjs/common';
import { FeeDTO } from '../../dto/fee';
import { FeeService } from '../../services/fee/fee.service';

@Controller('fee')
export class FeeController {
  constructor(private readonly feeService: FeeService) {}

  @Post()
  create(@Body() body: FeeDTO): Promise<any> {
    return this.feeService.create(body);
  }

  @Put(':id')
  update(@Param('id') parkingSlotId: string): Promise<any> {
    return this.feeService.update(parkingSlotId);
  }
}
