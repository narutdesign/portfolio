import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { profile } from '@/data/content'

export function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function Layout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-semibold">{profile.name}</Link>
          <nav className="flex gap-1">
            <Button variant="ghost" asChild><Link to="/#work">Work</Link></Button>
            <Button variant="ghost" asChild><Link to="/#about">About</Link></Button>
            <Button asChild><a href={`mailto:${profile.email}`}>Get in touch</a></Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer id="contact" className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="mb-8">Let's work together</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" size="lg" asChild>
              <a href={`mailto:${profile.email}`}>Get in touch</a>
            </Button>
            <Button variant="outline" size="lg" className="bg-transparent text-primary-foreground" asChild>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            </Button>
          </div>
          <p className="mt-16 text-sm opacity-70">{profile.name} © 2026</p>
        </div>
      </footer>
    </div>
  )
}
