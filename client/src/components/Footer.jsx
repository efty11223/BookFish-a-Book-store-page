import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-14 border-t border-line">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 md:grid-cols-3 md:px-6 md:py-12">
        <div>
          {
            <img
              className="h-[34px] w-auto mb-1"
              src="/bookfish-transparent2.png"
              alt="BookFish"
            />
          }
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink/65">
            A bookstore in print. For the well-read and the nearly there.
          </p>
        </div>
        <div className="text-sm leading-7 text-ink/70">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
            Visit
          </p>
          <p className="mt-2">
            48 Orchard Street
            <br />
            New York, NY 10002
          </p>
          <p>Tuesday–Sunday, 10–6</p>
        </div>
        <div className="grid grid-cols-2 gap-6 text-sm leading-7 text-ink/70">
          <div>
            <p className="font-sans text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
              Links
            </p>
            <a href="/#the-shelf" className="mt-2 block hover:text-forest">
              The Shelf
            </a>
            <a href="/#columns" className="block hover:text-forest">
              Booksellers’ columns
            </a>
            <a
              href="mailto:hello@folio.example"
              className="block hover:text-forest"
            >
              Contact
            </a>
          </div>
          <div>
            <p className="font-sans text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
              Newsletter
            </p>
            <a
              href="/#newsletter"
              className="mt-2 inline-flex items-center gap-1 hover:text-forest"
            >
              Sunday Margin <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-line px-4 py-4 text-center font-sans text-[11px] text-ink/50">
        © {new Date().getFullYear()} BookFish shop · Independent by nature
      </div>
    </footer>
  );
}
