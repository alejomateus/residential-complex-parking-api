import { ICommonAttributes } from '@models/common-interface-attributes';
import { ParkigSpotEnum } from '../types/parking-spot.enum';

export interface IParkingSpot extends ICommonAttributes {
  name: string;
  available: boolean;
  type: ParkigSpotEnum;
  userId?: string;
}
