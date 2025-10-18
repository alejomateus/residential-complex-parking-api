import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put
} from '@nestjs/common';
import { ParkingSpotDTO, ParkingSpotUpdateDTO } from '../dto/parking-spots.dto';
import { IParkingSpot } from '../models/parking-spots.interface';
import { ParkingSpotsService } from '../services/parking-spots.service';

@Controller('parking-spots')
export class ParkingSpotsController {
  constructor(private readonly parkingSpotsService: ParkingSpotsService) {}

  @Post()
  create(@Body() body: ParkingSpotDTO): Promise<IParkingSpot> {
    return this.parkingSpotsService.create(body);
  }

  @Get()
  findAll(): Promise<IParkingSpot[]> {
    return this.parkingSpotsService.find();
  }

  @Get('visitor-parking-spots')
  findVisitorParkingSpots(): Promise<IParkingSpot[]> {
    return this.parkingSpotsService.find(['carvisitor', 'motorcyclevisitor']);
  }

  @Get('user/:id')
  findParkingSpotbyUserId(@Param('id') id: string): Promise<IParkingSpot[]> {
    return this.parkingSpotsService.findByUserId(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<IParkingSpot> {
    return this.parkingSpotsService.findOne(id);
  }

  @Put(':id')
  async partialUpdate(
    @Param('id') id: string,
    @Body() parkingSpot: ParkingSpotUpdateDTO,
  ): Promise<IParkingSpot> {
    return this.parkingSpotsService.update(id, parkingSpot);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.parkingSpotsService.delete(id);
  }
}
