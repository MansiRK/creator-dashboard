import Image from "next/image";

type IconProps = {
  // The file name in /images/icons, without ".png".
  name: string;
  size: number;
  className?: string;
};

const Icon = ({ name, size, className = "" }: IconProps) => (
  <Image
    src={`/images/icons/${encodeURIComponent(name)}.png`}
    alt=""
    width={size}
    height={size}
    unoptimized
    className={`shrink-0 ${className}`}
  />
);

export default Icon;
