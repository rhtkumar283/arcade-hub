import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GameCardProps {
  title: string;
  description: string;
  href: string;
  emoji: string;
  badge: string;
  players: string;
}

export function GameCard({ title, description, href, emoji, badge, players }: GameCardProps) {
  return (
    <Link href={href} className="group block">
      <Card className="h-full transition-all duration-200 group-hover:shadow-md group-hover:-translate-y-1 group-hover:border-primary/50">
        <CardHeader>
          <div className="flex items-start justify-between mb-2">
            <span className="text-4xl">{emoji}</span>
            <div className="flex gap-2">
              <Badge variant="secondary">{badge}</Badge>
              <Badge variant="outline">{players}</Badge>
            </div>
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-sm font-medium text-primary group-hover:underline">
            Play now →
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
