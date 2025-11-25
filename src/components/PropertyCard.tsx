import { Card, CardContent, CardFooter } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Lock, MapPin, Home, Ruler } from "lucide-react";
import { Link } from "react-router-dom";
import { EncryptedBadge } from "./EncryptedBadge";

interface PropertyCardProps {
  id: string;
  imageUrl?: string;
  status: string;
}

export function PropertyCard({ id, imageUrl, status }: PropertyCardProps) {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden bg-card-gradient border-border/50">
      <div className="relative h-48 overflow-hidden bg-muted">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Property"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <Home className="h-16 w-16 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute top-3 right-3">
          <EncryptedBadge />
        </div>
        {status === "active" && (
          <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground">
            Active
          </Badge>
        )}
      </div>

      <CardContent className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Lock className="h-4 w-4 text-encrypted" />
          <span className="text-sm font-medium">🔒 Protected Information</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="font-mono text-encrypted">Location: Protected</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Ruler className="h-4 w-4 text-muted-foreground" />
            <span className="font-mono text-encrypted">Size: Protected</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Lock className="h-4 w-4 text-muted-foreground" />
            <span className="font-mono text-encrypted">Price: Protected</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground pt-2 border-t">
          All property data is encrypted using FHE (Fully Homomorphic Encryption)
        </p>
      </CardContent>

      <CardFooter className="p-5 pt-0">
        <Link to={`/property/${id}`} className="w-full">
          <Button className="w-full bg-primary hover:bg-primary/90" size="lg">
            View Details & Request Access
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
