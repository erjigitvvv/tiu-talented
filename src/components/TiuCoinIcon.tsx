import React from "react";

interface TiuCoinIconProps {
  size?: number;
  className?: string;
}

export default function TiuCoinIcon({
  size = 20,
  className = "",
}: TiuCoinIconProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full overflow-hidden flex-shrink-0 bg-[#070b18] ring-1 ring-amber-400/50 ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src="/images/tiu-coin.jpg"
        alt="TIU-Coin"
        width={size}
        height={size}
        className="w-full h-full object-cover scale-[1.34]"
      />
    </span>
  );
}
