import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Trash2, Edit } from "lucide-react";
import { format } from "date-fns";
import { Timestamp } from "firebase/firestore";

interface ReviewCardProps {
  id: string;
  username: string;
  rating: number;
  reviewText: string;
  createdAt: Date | Timestamp; // ✅ Accept both Date and Firebase Timestamp
  isOwner?: boolean;
  onDelete?: () => void;
  onEdit?: () => void;
}

const ReviewCard = ({
  username,
  rating,
  reviewText,
  createdAt,
  isOwner,
  onDelete,
  onEdit,
}: ReviewCardProps) => {
  const formattedDate =
    createdAt instanceof Timestamp ? createdAt.toDate() : createdAt;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <p className="font-semibold">{username}</p>
            <div className="flex items-center gap-1 mt-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < rating ? "fill-primary text-primary" : "text-muted"
                  }`}
                />
              ))}
            </div>
          </div>
          {isOwner && (
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={onEdit}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-2">
          {format(formattedDate, "MMM dd, yyyy")}
        </p>
        <p>{reviewText}</p>
      </CardContent>
    </Card>
  );
};

export default ReviewCard;
