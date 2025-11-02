import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import ReviewCard from "@/components/ReviewCard";
import {
  auth,
  onAuthStateChanged,
  deleteReview,
  getReviewsByUser,
  type User as FirebaseUser,
  type DocumentData,
} from "@/integrations/firebase";
import { toast } from "sonner";
import type { Timestamp } from "firebase/firestore";

interface Review extends DocumentData {
  id: string;
  movieId: string;
  comment: string;
  rating: number;
  createdAt: Timestamp;
  movieTitle?: string;
  moviePoster?: string;
  username?: string;
}

const MyReviews = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyReviews = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getReviewsByUser(user.uid);
      setReviews(data as Review[]);
    } catch (error: unknown) {
      console.error("Error fetching reviews:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to fetch your reviews"
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
      } else {
        navigate("/auth");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchMyReviews();
    }
  }, [user, fetchMyReviews]); // ✅ add fetchMyReviews here

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReview(reviewId);
      toast.success("Review deleted successfully");
      fetchMyReviews();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete review"
      );
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">My Reviews</h1>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading reviews...</p>
          </div>
        ) : reviews.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                id={review.id}
                username={review.username || user.displayName || "Anonymous"}
                rating={review.rating}
                reviewText={review.comment}
                createdAt={
                  review.createdAt?.toDate
                    ? review.createdAt.toDate()
                    : new Date()
                }
                isOwner={true}
                onDelete={() => handleDeleteReview(review.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              You haven't written any reviews yet
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate("/movies")}
            >
              Browse Movies
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default MyReviews;
