import Link from 'next/link'

import { ArrowUpIcon } from '@/components/Icons'
import { BOOKING_URL, CONTACT_EMAIL } from '@/lib/site'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-container site-footer-inner">
        <p className="m-0">
          &copy; {new Date().getFullYear()} Dr. Héctor Carrión &middot;{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> &middot;{' '}
          <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
            Schedule a 1:1
          </a>{' '}
          &middot; <Link href="/breedie-policy">App privacy</Link>
        </p>
        <a
          href="#top"
          className="inline-flex items-center gap-1.5 font-medium"
        >
          <span>Back to top</span>
          <ArrowUpIcon className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  )
}
