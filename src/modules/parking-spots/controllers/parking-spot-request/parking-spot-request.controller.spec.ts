import { Test, TestingModule } from '@nestjs/testing';
import { ParkingSpotRequestController } from './parking-spot-request.controller';

describe('ParkingSpotRequestController', () => {
  let controller: ParkingSpotRequestController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ParkingSpotRequestController],
    }).compile();

    controller = module.get<ParkingSpotRequestController>(ParkingSpotRequestController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
