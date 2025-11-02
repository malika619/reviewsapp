// src/pages/MovieDetails.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import ReviewCard from "@/components/ReviewCard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Star } from "lucide-react";
import { toast } from "sonner";

import {
  auth,
  onAuthStateChanged,
  addReview,
  updateReview,
  deleteReview,
  getReviewsByMovie,
  type User as FirebaseUser,
  type DocumentData,
  db, // 🔹 added for fetching users
} from "@/integrations/firebase";
import { Timestamp, doc, getDoc } from "firebase/firestore"; // 🔹 import doc and getDoc

// ---- Types ----
interface Movie {
  id: string;
  title: string;
  poster_path?: string;
  overview?: string;
  release_date?: string;
  runtime?: number;
  vote_average?: number;
}

interface Review extends DocumentData {
  id: string;
  movieId: string;
  userId: string;
  comment: string;
  rating: number;
  createdAt: Timestamp;
  username?: string;
}

const MovieDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [movie, setMovie] = useState<Movie | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  // ---- Auth Listener ----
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

  // ---- Fetch movie & reviews ----
  useEffect(() => {
    if (id) {
      fetchMovieDetails();
      fetchReviews();
    }
  }, [id]);

  const fetchMovieDetails = async () => {
    try {
      const response = await fetch(
        `https://api.themoviedb.org/3/movie/${id}?api_key=${import.meta.env.VITE_TMDB_API_KEY}`
      );
      const data: Movie = await response.json();
      setMovie(data);
    } catch (error) {
      console.error("Error fetching movie:", error);
      toast.error("Failed to load movie details");
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    if (!id) return;
    try {
      const data = await getReviewsByMovie(id);

      // 🔹 Fetch usernames for each review
      const reviewsWithUsernames = await Promise.all(
        data.map(async (rev) => {
          let username = "Anonymous";

          if (rev.userId) {
            try {
              const userDoc = await getDoc(doc(db, "users", rev.userId));
              if (userDoc.exists()) {
                username = userDoc.data().username || "Anonymous";
              }
            } catch (err) {
              console.error("Error fetching username:", err);
            }
          }

          return { ...rev, username } as Review;
        })
      );

      setReviews(reviewsWithUsernames);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  // ---- Submit review ----
  const handleSubmitReview = async () => {
    if (!user) return;

    if (!rating || !reviewText.trim()) {
      toast.error("Please provide a rating and comment");
      return;
    }

    try {
      if (editingReview) {
        await updateReview(editingReview.id, {
          rating,
          comment: reviewText,
        });
        toast.success("Review updated successfully");
      } else {
        await addReview(id!, user.uid, rating, reviewText);
        toast.success("Review submitted successfully");
      }

      setRating(0);
      setReviewText("");
      setEditingReview(null);
      setDialogOpen(false);
      fetchReviews();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to submit review");
    }
  };

  // ---- Delete review ----
  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReview(reviewId);
      toast.success("Review deleted successfully");
      fetchReviews();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to delete review");
    }
  };

  // ---- Edit review ----
  const handleEditReview = (review: Review) => {
    setEditingReview(review);
    setRating(review.rating);
    setReviewText(review.comment);
    setDialogOpen(true);
  };

  if (!user || loading) return null;

  const imageUrl = movie?.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "/placeholder.svg";

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      <main className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div className="md:col-span-1">
            <img src={imageUrl} alt={movie?.title} className="w-full rounded-lg shadow-lg" />
          </div>
          <div className="md:col-span-2">
            <h1 className="text-4xl font-bold mb-4">{movie?.title}</h1>
            <p className="text-muted-foreground mb-4">{movie?.overview}</p>
            <p>
              <span className="font-semibold">Release Date:</span> {movie?.release_date}
            </p>
            <p>
              <span className="font-semibold">Runtime:</span> {movie?.runtime} minutes
            </p>
          </div>
        </div>

        {/* Review Dialog */}
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Reviews</h2>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingReview(null);
                  setRating(0);
                  setReviewText("");
                }}
              >
                Write a Review
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingReview ? "Edit Review" : "Write a Review"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <p className="mb-2 font-semibold">Rating</p>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-8 w-8 cursor-pointer ${
                          i < rating ? "fill-primary text-primary" : "text-muted"
                        }`}
                        onClick={() => setRating(i + 1)}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 font-semibold">Your Review</p>
                  <Textarea
                    placeholder="Write your review here..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    rows={5}
                  />
                </div>
                <Button onClick={handleSubmitReview} className="w-full">
                  {editingReview ? "Update Review" : "Submit Review"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Review List */}
        <div className="space-y-4">
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <ReviewCard
                key={review.id}
                id={review.id}
                username={review.username || "Anonymous"}
                rating={review.rating}
                reviewText={review.comment}
                createdAt={review.createdAt?.toDate ? review.createdAt.toDate() : new Date()}
                isOwner={review.userId === user.uid}
                onDelete={() => handleDeleteReview(review.id)}
                onEdit={() => handleEditReview(review)}
              />
            ))
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No reviews yet. Be the first to review this movie!
            </p>
          )}
        </div>
      </main>
    </div>
  );
};

export default MovieDetails;
