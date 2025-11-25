import { Lock } from "lucide-react";
import { Badge } from "./ui/badge";

interface EncryptedBadgeProps {
  size?: "sm" | "md" | "lg";
}

export function EncryptedBadge({ size = "md" }: EncryptedBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5",
  };

  return (
    <Badge 
      className={`bg-encrypted text-encrypted-foreground border-encrypted/20 ${sizeClasses[size]} inline-flex items-center gap-1.5 shadow-glow`}
    >
      <Lock className="h-3 w-3" />
      Encrypted
    </Badge>
  );
}
