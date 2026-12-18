// Small line icons for the calls dashboard, drawn here because there are no
// files for them in /images/icons.
type IconProps = { size?: number; className?: string };

const svgProps = (size: number, className: string) => ({
  "aria-hidden": true,
  width: size,
  height: size,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: `shrink-0 ${className}`,
});

export const VideoIcon = ({ size = 12, className = "" }: IconProps) => (
  <svg {...svgProps(size, className)}>
    <rect x="1.5" y="4" width="9" height="8" rx="1.5" />
    <path d="M10.5 7l4-2.2v6.4l-4-2.2" />
  </svg>
);

export const PhoneIcon = ({ size = 12, className = "" }: IconProps) => (
  <svg {...svgProps(size, className)}>
    <path d="M5.6 2.2l1.2 2.9-1.5 1a7.5 7.5 0 003.6 3.6l1-1.5 2.9 1.2-.4 2.3a1 1 0 01-1 .8A10.3 10.3 0 012.5 3.6a1 1 0 01.8-1z" />
  </svg>
);

export const ClockIcon = ({ size = 11, className = "" }: IconProps) => (
  <svg {...svgProps(size, className)}>
    <circle cx="8" cy="8" r="6" />
    <path d="M8 4.8V8l2 1.4" />
  </svg>
);

export const TrendIcon = ({ size = 14, className = "" }: IconProps) => (
  <svg {...svgProps(size, className)}>
    <path d="M1.5 11.5l4.5-4.5 3 3 5.5-5.5M10.5 4.5h4v4" />
  </svg>
);

export const SparkleIcon = ({ size = 16, className = "" }: IconProps) => (
  <svg {...svgProps(size, className)}>
    <path d="M7 1.5l1.3 3.7L12 6.5 8.3 7.8 7 11.5 5.7 7.8 2 6.5l3.7-1.3zM12.5 10.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" />
  </svg>
);

export const BroadcastIcon = ({ size = 12, className = "" }: IconProps) => (
  <svg {...svgProps(size, className)}>
    <circle cx="8" cy="8" r="1.4" />
    <path d="M5.2 5.2a4 4 0 000 5.6M10.8 5.2a4 4 0 010 5.6M3.1 3.1a7 7 0 000 9.8M12.9 3.1a7 7 0 010 9.8" />
  </svg>
);

export const MoreIcon = ({ size = 16, className = "" }: IconProps) => (
  <svg {...svgProps(size, className)} stroke="none" fill="currentColor">
    <circle cx="3.5" cy="8" r="1.1" />
    <circle cx="8" cy="8" r="1.1" />
    <circle cx="12.5" cy="8" r="1.1" />
  </svg>
);
