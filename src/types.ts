export interface WineRating {
  id: string;
  user_id: string;
  wine_number: number;
  rating: number;
  session_id: string;
  created_at: string;
}

export interface WineStats {
  wine_number: number;
  mean_score: number;
  count: number;
}
