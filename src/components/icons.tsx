import {
  Crown, Shield, ShieldCheck, Sword, Coins, KeyRound, Package, Gem, Sparkles, Zap,
  type LucideIcon
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Crown, Shield, ShieldCheck, Sword, Coins, KeyRound, Package, Gem, Sparkles, Zap
};

export function ProductIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] || Package;
  return <Icon className={className} />;
}
