export interface ShopCourse {
  course_id: number;
  title: string;
  description: string;
  level: string;
  language: string;
  image_url: string | null;
  video_url: string | null;
  topics: string[];
  order: number;
  created_at: string;
  is_enrolled: boolean;
  pricing: {
    pricing_id: number;
    price: number;
    is_free: boolean;
    discount_price: number | null;
    discount_expires_at: string | null;
    created_at: string;
  };
}
