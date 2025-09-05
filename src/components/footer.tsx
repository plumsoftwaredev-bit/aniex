import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-border/40 py-6 md:py-8">
      <div className="container flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center text-sm text-muted-foreground">
            <p>
              © {new Date().getFullYear()} Aniex. All rights reserved.
            </p>
            <p className="mt-2 text-xs max-w-lg">
              Aniex Does Not Share Any Files On own server. We only index links from internet which are hosted on third-party services. we index links just like google.
            </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-shrink-0">
            <Link href="/privacy-policy" className="hover:text-primary transition-colors">
                Privacy Policy
            </Link>
        </div>
      </div>
    </footer>
  );
}
