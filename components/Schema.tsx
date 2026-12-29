/**
 * Schémas techniques au trait, un par métier. Les traits se dessinent quand `on` passe à vrai
 * (styles .schema dans globals.css). Purement décoratifs.
 */
export type CraftId = "web" | "mobile" | "backend" | "design" | "ai";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

function L({ path, at = 0, hot }: { path: string; at?: number; hot?: boolean }) {
  return <path d={path} data-draw pathLength={1} style={d(at)} className={hot ? "stroke-accent" : undefined} />;
}
function Dot({ x, y, r = 4, at = 0.8 }: { x: number; y: number; r?: number; at?: number }) {
  return <circle cx={x} cy={y} r={r} data-pop style={d(at)} className="fill-accent-soft" stroke="none" />;
}

const shapes: Record<CraftId, React.ReactNode> = {
  web: (
    <>
      <L path="M20 30H380V270H20Z" />
      <L path="M20 58H380" at={0.2} />
      <L path="M50 92H190M50 116H230M50 140H160" at={0.35} />
      <L path="M50 172H130V200H50Z" at={0.5} hot />
      <L path="M250 88H350V200H250Z" at={0.45} />
      <L path="M250 176L285 138L312 166L330 150L350 172" at={0.7} />
      <L path="M50 230H135M157 230H242M264 230H350" at={0.8} />
      <Dot x={36} y={44} r={3} /><Dot x={48} y={44} r={3} /><Dot x={60} y={44} r={3} />
    </>
  ),
  mobile: (
    <>
      <L path="M150 14H250Q268 14 268 32V268Q268 286 250 286H150Q132 286 132 268V32Q132 14 150 14Z" />
      <L path="M182 28H218" at={0.3} />
      <L path="M132 150C165 150 160 95 200 95S235 170 268 170" at={0.45} hot />
      <L path="M148 200H252V228H148ZM148 240H252V268H148Z" at={0.6} />
      <L path="M132 80H60V130M268 120H340V180" at={0.8} />
      <Dot x={200} y={95} r={6} /><Dot x={60} y={130} at={1.4} /><Dot x={340} y={180} at={1.4} />
    </>
  ),
  backend: (
    <>
      <L path="M160 120H240V180H160Z" hot />
      <L path="M30 40H110V84H30ZM30 216H110V260H30Z" at={0.25} />
      <L path="M110 62H135V138H160M110 238H135V162H160" at={0.45} />
      <L path="M240 150H290" at={0.65} />
      <path d="M290 100C290 84 370 84 370 100V200C370 216 290 216 290 200Z" data-draw pathLength={1} style={d(0.75)} />
      <L path="M290 100C290 116 370 116 370 100M290 134C290 150 370 150 370 134M290 167C290 183 370 183 370 167" at={0.95} />
      <Dot x={135} y={138} /><Dot x={135} y={162} /><Dot x={265} y={150} at={1.2} />
    </>
  ),
  design: (
    <>
      <L path="M50 240C90 40 190 40 200 150S310 260 350 60" hot />
      <L path="M50 240L90 70M200 150L200 60M200 150L200 240M350 60L310 230" at={0.5} />
      <L path="M42 232H58V248H42ZM192 142H208V158H192ZM342 52H358V68H342Z" at={0.7} />
      <Dot x={90} y={70} at={1} /><Dot x={200} y={60} at={1} /><Dot x={200} y={240} at={1} /><Dot x={310} y={230} at={1} />
      <L path="M20 20H380M20 280H380" at={0.9} />
    </>
  ),
  ai: (
    <>
      <L path="M200 150m-34 0a34 34 0 1 0 68 0a34 34 0 1 0 -68 0" hot />
      <L path="M200 150m-84 0a84 84 0 1 0 168 0a84 84 0 1 0 -168 0" at={0.25} />
      <L path="M200 150m-132 0a132 132 0 1 0 264 0a132 132 0 1 0 -264 0" at={0.45} />
      <L path="M224 126L259 91M176 174L107 243M166 150H68M222 176L293 244M200 116V66" at={0.6} />
      <Dot x={259} y={91} r={6} /><Dot x={107} y={243} at={1} /><Dot x={68} y={150} at={1.1} /><Dot x={293} y={244} r={6} at={1.2} /><Dot x={200} y={66} at={1.3} />
    </>
  ),
};

export function Schema({ id, on, className }: { id: CraftId; on: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 300" fill="none" stroke="currentColor" strokeWidth="1.5" data-on={on} className={`schema text-accent-soft/60 ${className ?? ""}`}>
      {shapes[id]}
    </svg>
  );
}
