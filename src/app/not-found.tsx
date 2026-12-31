import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f5efe3] p-6 text-[#1f1914]">
      <div className="max-w-[440px] rounded-2xl border border-[#1f1914]/15 bg-[#fbf8f1] p-8 shadow-xl">
        <div className="chop-font mb-3.5 inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#be3a2b] text-lg font-bold text-[#fdf6ec]">
          童
        </div>
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#be3a2b]">
          404 · Off the Board (??)
        </div>
        <h1 className="mt-2 font-serif text-3xl font-semibold">
          That square doesn’t exist.
        </h1>
        <p className="mt-2.5 mb-6 text-sm leading-relaxed text-[#54493f]">
          Looks like that URL wandered past the h-file. Let’s take back the move
          and return to the Study Board.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-[#1f1914] px-4 py-2.5 text-sm font-semibold text-[#f5efe3] transition hover:bg-[#be3a2b]"
        >
          Return to the Study Board
        </Link>
      </div>
    </main>
  );
}
