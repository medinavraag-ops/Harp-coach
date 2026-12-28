interface LogoProps {
  size?: number
}

export function Logo({ size = 42 }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#E86F45" />
      <rect x="10" y="20" width="44" height="25" rx="6" fill="#FFF9EE" />
      <rect x="10" y="20" width="44" height="7" rx="3" fill="#D8E6DC" />
      <rect x="10" y="38" width="44" height="7" rx="3" fill="#D8E6DC" />
      {Array.from({ length: 7 }, (_, index) => (
        <rect key={index} x={15 + index * 5} y="24" width="2.5" height="17" rx="1" fill="#173F35" />
      ))}
    </svg>
  )
}
