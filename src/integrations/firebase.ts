// src/integrations/firebase.ts
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp, // ✅ import Timestamp directly from Firebase
  type DocumentData,
} from "firebase/firestore";

// 1️⃣ Firebase config (fixed for Vite)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// 2️⃣ Initialize Firebase
const app = initializeApp(firebaseConfig);

// 3️⃣ Auth
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Sign in with Google
const signInWithGoogle = async (): Promise<User> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in:", error);
    throw error;
  }
};

// Sign out
const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
  }
};

// 4️⃣ Firestore
const db = getFirestore(app);

// Add review
const addReview = async (
  movieId: string,
  userId: string,
  rating: number,
  comment: string
) => {
  const reviewRef = collection(db, "reviews");
  const newReview = {
    movieId,
    userId,
    rating,
    comment,
    createdAt: Timestamp.now(),
  };
  const docRef = await addDoc(reviewRef, newReview);
  return { id: docRef.id, ...newReview };
};

// Get reviews by movie
const getReviewsByMovie = async (movieId: string) => {
  const reviewRef = collection(db, "reviews");
  const q = query(reviewRef, where("movieId", "==", movieId));
  const snapshot = await getDocs(q);
  const reviews: DocumentData[] = [];
  snapshot.forEach((doc) => {
    reviews.push({ id: doc.id, ...doc.data() });
  });
  return reviews;
};

// Get reviews by user
const getReviewsByUser = async (userId: string) => {
  const reviewRef = collection(db, "reviews");
  const q = query(reviewRef, where("userId", "==", userId));
  const snapshot = await getDocs(q);
  const reviews: DocumentData[] = [];
  snapshot.forEach((doc) => {
    reviews.push({ id: doc.id, ...doc.data() });
  });
  return reviews;
};

// Update review
const updateReview = async (
  reviewId: string,
  data: Partial<{ rating: number; comment: string }>
) => {
  const reviewDoc = doc(db, "reviews", reviewId);
  await updateDoc(reviewDoc, data);
};

// Delete review
const deleteReview = async (reviewId: string) => {
  const reviewDoc = doc(db, "reviews", reviewId);
  await deleteDoc(reviewDoc);
};

// ✅ Exports
export {
  auth,
  db,
  signInWithGoogle,
  logout,
  addReview,
  getReviewsByMovie,
  getReviewsByUser,
  updateReview,
  deleteReview,
  onAuthStateChanged,
  Timestamp, // ✅ export Timestamp for use in other files
};
export type { User, DocumentData };
