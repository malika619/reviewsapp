export interface Review {
  id?: string;
  movieId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface User {
  uid: string;
  displayName?: string;
  email: string;
  photoURL?: string;
}
