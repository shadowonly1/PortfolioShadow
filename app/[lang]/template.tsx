/** Remonté à chaque changement de page : le nouvel écran s'ouvre depuis le noir. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div aria-hidden className="page-veil" />
    </>
  );
}
