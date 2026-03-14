import Image from "next/image";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  username: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: { container: "h-8 w-8", text: "text-xs" },
  md: { container: "h-10 w-10", text: "text-sm" },
  lg: { container: "h-16 w-16", text: "text-lg" },
};

export function UserAvatar({ username, avatarUrl, size = "md", className }: UserAvatarProps) {
  const sizes = sizeMap[size];
  const initials = username.slice(0, 2).toUpperCase();

  if (avatarUrl) {
    return (
      <div
        className={cn("rounded-full overflow-hidden ring-2 ring-border", sizes.container, className)}
      >
        <Image
          src={avatarUrl}
          alt={username}
          width={64}
          height={64}
          className="object-cover w-full h-full"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-full bg-primary flex items-center justify-center ring-2 ring-border",
        sizes.container,
        className,
      )}
    >
      <span className={cn("text-primary-foreground font-semibold", sizes.text)}>{initials}</span>
    </div>
  );
}
