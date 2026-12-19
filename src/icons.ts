// The Lucide icons the site uses. Naming one that is not listed fails the type check,
// so a typo can never fall back to a placeholder glyph.

import ArrowLeftRight from "@lucide/astro/icons/arrow-left-right";
import ArrowRight from "@lucide/astro/icons/arrow-right";
import ArrowUpRight from "@lucide/astro/icons/arrow-up-right";
import BookOpenText from "@lucide/astro/icons/book-open-text";
import Check from "@lucide/astro/icons/check";
import Copy from "@lucide/astro/icons/copy";
import FileText from "@lucide/astro/icons/file-text";
import GitFork from "@lucide/astro/icons/git-fork";
import Grid2x2 from "@lucide/astro/icons/grid-2x2";
import Landmark from "@lucide/astro/icons/landmark";
import LibraryBig from "@lucide/astro/icons/library-big";
import Mail from "@lucide/astro/icons/mail";
import Minus from "@lucide/astro/icons/minus";
import Moon from "@lucide/astro/icons/moon";
import Play from "@lucide/astro/icons/play";
import PlugZap from "@lucide/astro/icons/plug-zap";
import Plus from "@lucide/astro/icons/plus";
import RotateCcw from "@lucide/astro/icons/rotate-ccw";
import ScanSearch from "@lucide/astro/icons/scan-search";
import ScanText from "@lucide/astro/icons/scan-text";
import Send from "@lucide/astro/icons/send";
import ShieldCheck from "@lucide/astro/icons/shield-check";
import Sparkles from "@lucide/astro/icons/sparkles";
import SquareCode from "@lucide/astro/icons/square-code";
import Sun from "@lucide/astro/icons/sun";
import TriangleExclamationPoint from "@lucide/astro/icons/triangle-exclamation-point";
import Waypoints from "@lucide/astro/icons/waypoints";
import X from "@lucide/astro/icons/x";

export const ICONS = {
  "arrow-left-right": ArrowLeftRight,
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  "book-open-text": BookOpenText,
  "check": Check,
  "copy": Copy,
  "file-text": FileText,
  "git-fork": GitFork,
  "grid-2x2": Grid2x2,
  "landmark": Landmark,
  "library-big": LibraryBig,
  "mail": Mail,
  "minus": Minus,
  "moon": Moon,
  "play": Play,
  "plug-zap": PlugZap,
  "plus": Plus,
  "rotate-ccw": RotateCcw,
  "scan-search": ScanSearch,
  "scan-text": ScanText,
  "send": Send,
  "shield-check": ShieldCheck,
  "sparkles": Sparkles,
  "square-code": SquareCode,
  "sun": Sun,
  "triangle-exclamation-point": TriangleExclamationPoint,
  "waypoints": Waypoints,
  "x": X,
} as const;

export type IconName = keyof typeof ICONS;
