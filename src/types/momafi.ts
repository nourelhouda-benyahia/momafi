export type OrderStatus = 'pending' | 'confirmed' | 'dispatched' | 'delivered';
export type Language = 'en' | 'ar';
export type ThemeMode = 'light' | 'dark';

export interface BrickOrder {
  id: string;
  userId: string;
  customerName: string;
  phone: string;
  address: string;
  email: string;
  quantity: number;
  unitPriceDa: number;
  totalPriceDa: number;
  note: string;
  status: OrderStatus;
  createdAtMs: number;
}

export interface ProductionLog {
  id: string;
  createdBy: string;
  dateStr: string;
  bricksMade: number;
  totalCostDa: number;
  notes: string;
  createdAtMs: number;
}

export interface ClientReview {
  id: string;
  userId: string;
  authorName: string;
  productRating: number;
  serviceRating: number;
  comment: string;
  createdAtMs: number;
}

export const DEFAULT_BRICK_PRICE_DA = 30;
export const MOMAFI_CONTACT = {
  phoneDisplay: '0772281897',
  phoneHref: 'tel:0772281897',
  email: 'houdaabenyahia@gmail.com',
  emailHref: 'mailto:houdaabenyahia@gmail.com',
  yardAddressEn: 'Baidaa Bordj - Setif',
  yardAddressAr: 'البيضاء برج - سطيف',
  dispatchHoursEn: 'Sat - Thu · 07:00 - 18:00',
  dispatchHoursAr: 'السبت - الخميس · 07:00 - 18:00',
};
