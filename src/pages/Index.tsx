// src/pages/Index.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import MovieCard from "@/components/MovieCard";
import { Button } from "@/components/ui/button";
import { auth, onAuthStateChanged, type User as FirebaseUser } from "@/integrations/firebase";

// ---- Types ----
interface Movie {
  id: number;
  title: string;
  poster_path?: string;
  overview?: string;
  vote_average?: number;
}

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  // ---- Auth listener ----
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

  // ---- Fetch popular movies ----
  useEffect(() => {
    if (user) {
      fetchPopularMovies();
    }
  }, [user]);

  const fetchPopularMovies = async () => {
    try {
      const response = await fetch(
        `https://api.themoviedb.org/3/movie/popular?api_key=${import.meta.env.VITE_TMDB_API_KEY}&page=1`
      );
      const data = await response.json();
      setMovies(data.results || []);
    } catch (error) {
      console.error("Error fetching movies:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Popular Movies</h1>
          <p className="text-muted-foreground">Discover and review the latest movies</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading movies...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                id={movie.id} // ✅ number type now
                title={movie.title}
                posterPath={movie.poster_path}
                rating={movie.vote_average}
                overview={movie.overview}
              />
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Button onClick={() => navigate("/movies")} size="lg">
            Browse All Movies
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Index;
