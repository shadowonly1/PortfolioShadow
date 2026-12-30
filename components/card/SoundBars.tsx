export function SoundBars({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={on ? "sound-bars sound-on" : "sound-bars"}>
      <i />
      <i />
      <i />
    </span>
  );
}
