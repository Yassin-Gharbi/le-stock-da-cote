import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-white border-b border-anthracite/10">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          {/* Place ton logo dans public/logo.png (ou logo.svg) */}
          <img src="/logo.png" alt="Le Stock D’à Côté" className="h-30 w-auto" />
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
          <Link href="/annonces" className="rounded-md bg-anthracite px-4 py-2 font-semibold text-fond hover:brightness-95">
            Annonces
          </Link>
          <Link
            href="/annonces/nouvelle"
            className="rounded-md bg-brand px-4 py-2 font-semibold text-anthracite hover:brightness-95"
          >
            Vendre mes chutes
          </Link>
        </nav>
      </div>
    </header>
  );
}