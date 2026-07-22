export interface AppEvent {
  id?: number;
  name: string;
  date: string;
  location: string;
  category: string;
  capacity: number;
  price: number;
  status: 'Active' | 'Upcoming' | 'Cancelled' | 'Completed';
  organizerId?: number | null;
  approvalStatus?: 'Draft' | 'Pending Review' | 'Approved' | 'Rejected' | 'Correction Required' | string;
  rejectionReason?: string | null;
}
