export interface Fee {
  id?: string;
  licensePlate: string;
  phone: string;
  observations?: string;
  startDateTime?: string | number;
  endDateTime?: string | number;
  parkingSlotId?: string;
  total?: string;
  createdAt?: Date;
}
