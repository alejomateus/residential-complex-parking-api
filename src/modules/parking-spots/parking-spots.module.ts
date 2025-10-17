import { Module } from '@nestjs/common';
import { ParkingSpotsController } from './controllers/parking-spots.controller';
import { ParkingSpotsService } from './services/parking-spots.service';

@Module({
  controllers: [ParkingSpotsController],
  providers: [ParkingSpotsService],
  exports: [ParkingSpotsService],
})
export class ParkingSpotsModule {}
