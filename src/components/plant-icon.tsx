import type { LucideIcon } from "lucide-react";
import { Carrot, Circle, Flower2, Leaf, Sprout, Sun } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  fruit: Sun,
  leaf: Leaf,
  root: Carrot,
  vine: Sprout,
  herb: Leaf,
  stalk: Sprout,
  flower: Flower2
};

interface PlantIconProps {
  iconKey: string;
  className?: string;
  size?: number;
}

export function PlantIcon({ iconKey, className, size = 16 }: PlantIconProps) {
  const Icon = ICONS[iconKey] ?? Circle;
  return <Icon className={className} size={size} strokeWidth={2.1} />;
}
