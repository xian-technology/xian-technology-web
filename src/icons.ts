// The Lucide icons the site uses. Naming one that is not listed fails the type check,
// so a typo can never fall back to a placeholder glyph.

import ArrowLeftRight from "@lucide/astro/icons/arrow-left-right";
import ArrowRight from "@lucide/astro/icons/arrow-right";
import ArrowUpRight from "@lucide/astro/icons/arrow-up-right";
import AtSign from "@lucide/astro/icons/at-sign";
import BookOpenText from "@lucide/astro/icons/book-open-text";
import Braces from "@lucide/astro/icons/braces";
import Check from "@lucide/astro/icons/check";
import Copy from "@lucide/astro/icons/copy";
import Cpu from "@lucide/astro/icons/cpu";
import Download from "@lucide/astro/icons/download";
import FileText from "@lucide/astro/icons/file-text";
import GitFork from "@lucide/astro/icons/git-fork";
import Grid2x2 from "@lucide/astro/icons/grid-2x2";
import Landmark from "@lucide/astro/icons/landmark";
import LibraryBig from "@lucide/astro/icons/library-big";
import ListChecks from "@lucide/astro/icons/list-checks";
import Mail from "@lucide/astro/icons/mail";
import Minus from "@lucide/astro/icons/minus";
import Moon from "@lucide/astro/icons/moon";
import Package from "@lucide/astro/icons/package";
import Play from "@lucide/astro/icons/play";
import PlugZap from "@lucide/astro/icons/plug-zap";
import Plus from "@lucide/astro/icons/plus";
import Puzzle from "@lucide/astro/icons/puzzle";
import RotateCcw from "@lucide/astro/icons/rotate-ccw";
import ScanSearch from "@lucide/astro/icons/scan-search";
import ScanText from "@lucide/astro/icons/scan-text";
import Send from "@lucide/astro/icons/send";
import ShieldCheck from "@lucide/astro/icons/shield-check";
import Smartphone from "@lucide/astro/icons/smartphone";
import Sparkles from "@lucide/astro/icons/sparkles";
import SquareCode from "@lucide/astro/icons/square-code";
import Sun from "@lucide/astro/icons/sun";
import Terminal from "@lucide/astro/icons/terminal";
import TriangleExclamationPoint from "@lucide/astro/icons/triangle-exclamation-point";
import Vote from "@lucide/astro/icons/vote";
import Wallet from "@lucide/astro/icons/wallet";
import Waypoints from "@lucide/astro/icons/waypoints";
import X from "@lucide/astro/icons/x";

export const ICONS = {
  "arrow-left-right": ArrowLeftRight,
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  "at-sign": AtSign,
  "book-open-text": BookOpenText,
  "braces": Braces,
  "check": Check,
  "copy": Copy,
  "cpu": Cpu,
  "download": Download,
  "file-text": FileText,
  "git-fork": GitFork,
  "grid-2x2": Grid2x2,
  "landmark": Landmark,
  "library-big": LibraryBig,
  "list-checks": ListChecks,
  "mail": Mail,
  "minus": Minus,
  "moon": Moon,
  "package": Package,
  "play": Play,
  "plug-zap": PlugZap,
  "plus": Plus,
  "puzzle": Puzzle,
  "rotate-ccw": RotateCcw,
  "scan-search": ScanSearch,
  "scan-text": ScanText,
  "send": Send,
  "shield-check": ShieldCheck,
  "smartphone": Smartphone,
  "sparkles": Sparkles,
  "square-code": SquareCode,
  "sun": Sun,
  "terminal": Terminal,
  "triangle-exclamation-point": TriangleExclamationPoint,
  "vote": Vote,
  "wallet": Wallet,
  "waypoints": Waypoints,
  "x": X,
} as const;

export type IconName = keyof typeof ICONS;
