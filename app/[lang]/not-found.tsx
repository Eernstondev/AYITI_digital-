import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap flex flex-1 flex-col items-start justify-center gap-5 py-20">
      <h1 className="text-4xl">Page introuvable</h1>
      <p className="text-body">Paj sa a pa egziste. This page does not exist.</p>
      <Link href="/" className="btn">AYITI DIGITAL</Link>
    </main>
  );
}
