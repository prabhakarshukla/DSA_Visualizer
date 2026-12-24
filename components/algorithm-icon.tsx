import type { ComponentType, SVGProps } from "react";
import {
  ArrowRight,
  Boxes,
  CircleDot,
  Clock,
  Code2,
  Database,
  Layers3,
  Link2,
  List,
  ListOrdered,
  Network,
  Play,
  RefreshCcw,
  Route,
  Search,
  Share2,
  SortAsc,
  TrendingUp,
  Unplug,
  Zap,
} from "lucide-react";

const ICON_MAP: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  ArrowRight,
  Boxes,
  CircleDot,
  Clock,
  Code2,
  Database,
  Link2,
  List,
  ListOrdered,
  Layers3,
  Network,
  Play,
  RefreshCcw,
  Route,
  Search,
  Share2,
  SortAsc,
  TrendingUp,
  Unplug,
  Zap,
};

export function AlgorithmIcon({ name }: { name: string }) {
  const Icon = ICON_MAP[name];
  if (!Icon) {
    return <span>▭</span>;
  }
  return <Icon className="h-4 w-4" />;
}
