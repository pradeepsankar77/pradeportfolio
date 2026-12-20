'use client'

import { useCallback, useMemo, useState } from 'react'
import Elias from '@/components/ui/elias-author-hero'
import type { EliasBook } from '@/components/ui/elias-author-hero'
import { VideoIntroLoader } from '@/components/ui/video-intro-loader'
import { PortfolioSections } from '@/components/portfolio-sections'
import { usePortfolioData } from '@/components/portfolio-provider'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''
const ART_CYCLE: Array<EliasBook['art']> = ['sunrise', 'lamp', 'path', 'days']
const SPINE_CYCLE = ['#ff9f80', '#8fb59a', '#b4a6d8', '#a3c8de']

export default function HomePage() {
  const { siteContent, projects } = usePortfolioData()
  const [introOpen, setIntroOpen] = useState(true)
  const [heroReady, setHeroReady] = useState(false)

  const handleExitStart = useCallback(() => {
    setHeroReady(true)
  }, [])

  const handleIntroComplete = useCallback(() => {
    setIntroOpen(false)
    setHeroReady(true)
  }, [])

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setIntroOpen(true)
  }, [])

  const books = useMemo<EliasBook[]>(
    () =>
      projects.slice(0, 4).map((p, idx) => {
        const words = p.title.split(/\s+/).filter(Boolean)
        return {
          label: p.status === 'idea' ? 'Project Idea' : p.category,
          title: p.title,
          coverLines: words.slice(0, 3),
          topics: p.stack.slice(0, 2),
          art: ART_CYCLE[idx % ART_CYCLE.length],
          colors: {
            cover: p.tint || '#f8dccb',
            type: '#171412',
            spine: SPINE_CYCLE[idx % SPINE_CYCLE.length]
          },
          chapter: `Case Study ${String(idx + 1).padStart(2, '0')}`,
          chapterTitle: p.title,
          text: p.summary
        }
      }),
    [projects]
  )

  const { hero, contact } = siteContent

  return (
    <>
      <a href='#projects' className='skip-link'>
        Skip to projects
      </a>

      <VideoIntroLoader
        src={`${BASE_PATH}/videos/intro.mp4`}
        open={introOpen}
        brand={hero.brandName}
        caption='Loading portfolio'
        maxWaitSeconds={18}
        onExitStart={handleExitStart}
        onComplete={handleIntroComplete}
      />

      <Elias
        brand={{ name: hero.brandName, href: '#top' }}
        navLinks={{
          left: [
            { label: 'Home', href: '#top', active: true },
            { label: 'Projects', href: '#projects' }
          ],
          right: [
            { label: 'Certificates', href: '#certificates' },
            { label: 'Services', href: '#services' }
          ]
        }}
        navCta={{ label: 'Contact', href: '#contact' }}
        navStatus={{ label: hero.statusLabel, detail: hero.statusDetail }}
        name={{ first: hero.firstName, last: hero.lastName }}
        intro={{
          roles: hero.roles,
          headline: [hero.headlineLine1, hero.headlineLine2].filter(Boolean),
          description: hero.description
        }}
        portrait={{
          src: `${BASE_PATH}/images/pradeep-cutout.png`,
          alt: `${hero.firstName} ${hero.lastName} portrait`,
          width: 1283,
          height: 1391
        }}
        books={books}
        bookCard={{
          href: '#projects',
          open: 'Open',
          close: 'Close and show the next project',
          folio: '01'
        }}
        letter={{
          eyebrow: hero.letterEyebrow,
          greeting: hero.letterGreeting,
          stamp: hero.letterStamp,
          postmark: hero.letterPostmark,
          seal: hero.letterSeal,
          sealing: 'Sealed for',
          messages: hero.letterMessages,
          counter: 'Note'
        }}
        socialLinks={[
          { label: 'GitHub', href: contact.githubUrl || 'https://github.com/pradeep' },
          { label: 'LinkedIn', href: contact.linkedinUrl || 'https://linkedin.com' },
          { label: 'Email', href: `mailto:${contact.email}` }
        ]}
        showSplash={false}
        introReady={heroReady}
      />

      <PortfolioSections onReplayIntro={handleReplayIntro} />
    </>
  )
}
