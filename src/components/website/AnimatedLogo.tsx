import Image from "next/image";
import logo from "@/public/logo/logo.png"; // use your real logo file

const sparks = Array.from({ length: 14 }, (_, i) => ({
  left: 36 + ((i * 53) % 60),
  top: 12 + ((i * 37) % 70),
  delay: 3.2 + (i % 7) * 0.22,
  size: 2 + (i % 3),
}));

export default function AnimatedLogo({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div className={`logo-stage relative ${className}`}>
      <div className="logo-glow">
        <div className="logo-reveal">
          <Image
            src={logo}
            alt="JobSpring"
            priority
            className="h-auto w-full"
          />
        </div>
      </div>

      {/* light bar that follows the reveal edge */}
      <span aria-hidden className="logo-edge" />

      {/* light trail that swoops up to the arrow */}
      <svg
        aria-hidden
        className="logo-trail"
        viewBox="0 0 100 31"
        preserveAspectRatio="none"
      >
        <path
          className="trail-line"
          pathLength={1}
          d="M -2 30 C 6 31, 14 24, 20 14 S 29 4, 33 1"
        />
        <path
          className="trail-head"
          pathLength={1}
          d="M -2 30 C 6 31, 14 24, 20 14 S 29 4, 33 1"
        />
      </svg>

      {sparks.map((s, i) => (
        <span
          key={i}
          aria-hidden
          className="logo-spark"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
