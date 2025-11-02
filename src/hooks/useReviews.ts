// src/hooks/useReviews.ts
import { collection, addDoc, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/integrations/firebase";

// Add a review
export const addReview = async (userId: string, movieId: string, rating: number, content: string) => {
  return await addDoc(collection(db, "reviews"), {
    userId,
    movieId,
    rating,
    content,
    createdAt: new Date()
  });
};

// Get reviews for a movie
export const getReviews = async (movieId: string) => {
  const q = query(
    collection(db, "reviews"),
    where("movieId", "==", movieId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
