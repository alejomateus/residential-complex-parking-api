import { Module } from '@nestjs/common';
import { ParkingSpotsModule } from '../parking-spots/parking-spots.module';
import { FeeController } from './controllers/fee/fee.controller';
import { FeeService } from './services/fee/fee.service';

@Module({
  controllers: [FeeController],
  imports: [ParkingSpotsModule],
  providers: [FeeService],
})
export class FeeModule {}
