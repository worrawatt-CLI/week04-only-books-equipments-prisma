export const EQUIPMENT_TYPES = [
  'camera',
  'laptop',
  'sensor',
  'projector',
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const EQUIPMENT_STATUSES = ['available', 'borrowed', 'repair'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export type Equipment = {
  id: number;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  pricePerDay: number;
  year: number;
};

export const equipments: Equipment[] = [
  { id: 1, name: 'Sony Alpha A7 IV', type: 'camera', status: 'available', pricePerDay: 1200, year: 2566 },
  { id: 2, name: 'Canon EOS R6 Mark II', type: 'camera', status: 'borrowed', pricePerDay: 1500, year: 2567 },
  { id: 3, name: 'MacBook Pro 14 M3', type: 'laptop', status: 'available', pricePerDay: 900, year: 2567 },
  { id: 4, name: 'Dell XPS 15 Lab', type: 'laptop', status: 'repair', pricePerDay: 0, year: 2564 },
  { id: 5, name: 'Lenovo ThinkPad T14', type: 'laptop', status: 'available', pricePerDay: 600, year: 2565 },
  { id: 6, name: 'DHT22 Temperature Sensor Kit', type: 'sensor', status: 'available', pricePerDay: 150, year: 2563 },
  { id: 7, name: 'LiDAR RPLIDAR A1', type: 'sensor', status: 'borrowed', pricePerDay: 450, year: 2565 },
  { id: 8, name: 'Ultrasonic HC-SR04 Pack', type: 'sensor', status: 'available', pricePerDay: 100, year: 2562 },
  { id: 9, name: 'Epson EB-X51 Projector', type: 'projector', status: 'available', pricePerDay: 800, year: 2564 },
  { id: 10, name: 'BenQ TH685i 4K Projector', type: 'projector', status: 'repair', pricePerDay: 0, year: 2566 },
];
