export const BOOKING_ROOMS = ['R301', 'R302', 'R401', 'R402'] as const;
export type BookingRoom = (typeof BOOKING_ROOMS)[number];

export type Booking = {
  id: number;
  room: BookingRoom;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
};

export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookedBy: 'ธนกฤต วงศ์เรือง', date: '2026-12-01', startHour: 9, hours: 2 },
  { id: 2, room: 'R301', bookedBy: 'ปวีณา สุขเจริญ', date: '2026-12-01', startHour: 13, hours: 3 },
  { id: 3, room: 'R302', bookedBy: 'อนุชา พรหมมา', date: '2026-12-01', startHour: 10, hours: 2 },
  { id: 4, room: 'R401', bookedBy: 'สิรินทร์ ใจงาม', date: '2026-12-02', startHour: 8, hours: 4 },
  { id: 5, room: 'R402', bookedBy: 'กิตติพงษ์ รัตนกุล', date: '2026-12-02', startHour: 14, hours: 2 },
  { id: 6, room: 'R301', bookedBy: 'นภัสสร ศรีสวัสดิ์', date: '2026-12-03', startHour: 11, hours: 1 },
  { id: 7, room: 'R302', bookedBy: 'วรพล ชัยวัฒน์', date: '2026-12-03', startHour: 15, hours: 2 },
  { id: 8, room: 'R401', bookedBy: 'ธนกฤต วงศ์เรือง', date: '2026-12-04', startHour: 9, hours: 3 },
  { id: 9, room: 'R402', bookedBy: 'ปวีณา สุขเจริญ', date: '2026-12-04', startHour: 16, hours: 2 },
  { id: 10, room: 'R302', bookedBy: 'Alice Johnson', date: '2026-12-05', startHour: 13, hours: 2 },
];
