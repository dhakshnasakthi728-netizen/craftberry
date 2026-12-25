/** Original CSS/SVG handmade decorations — crochet scallops, blooms and paper texture. */

export function FlowerDecor({
  size = 54,
  petal = '#F5C3D1',
  center = '#E8B66B',
  className = '',
}: {
  size?: number;
  petal?: string;
  center?: string;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <ellipse key={a} cx="32" cy="17" rx="8" ry="12" fill={petal} transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="8.5" fill={center} />
      <circle cx="29.5" cy="29.5" r="2.5" fill="#FFFDF8" opacity="0.8" />
    </svg>
  );
}

export function CrochetDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-berry-200 sm:w-24" />
      <FlowerDecor size={26} />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-berry-200 sm:w-24" />
    </div>
  );
}

export function YarnBallDecor({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="42" fill="#DDD0F0" stroke="#C5AEE5" strokeWidth="3" />
      <path d="M16 38 Q50 26 84 38 M12 52 Q50 40 88 52 M16 66 Q50 54 84 66 M28 26 Q50 56 72 78 M22 44 Q50 72 68 86" fill="none" stroke="#FFFDF8" strokeWidth="2.5" opacity="0.7" />
      <path d="M84 70 Q96 88 78 96" fill="none" stroke="#9A7BC7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function ScallopStrip({ color = '#F5C3D1', className = '' }: { color?: string; className?: string }) {
  return <div className={`h-3 w-full opacity-70 ${className}`} style={{ backgroundImage: `radial-gradient(circle at 10px 0, ${color} 9px, transparent 10px), radial-gradient(circle at 30px 0, ${color} 9px, transparent 10px)`, backgroundSize: '40px 12px', backgroundRepeat: 'repeat-x' }} aria-hidden="true" />;
}
