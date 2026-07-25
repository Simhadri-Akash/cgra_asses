'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { CgraProvider, useCgra } from '@/lib/cgra/store'
import { PageHeader } from './page-header'
import { ResponsibilityPanel } from './responsibility-panel'
import { SectionNav } from './section-nav'
import { ContextPanel } from './context-panel'
import { DashboardState } from './dashboard-state'
import { FormState } from './form-state'
import { ReviewState } from './review-state'
import { ResultState } from './result-state'
import { SignoffState } from './signoff-state'
import { EmergencyOverlay } from './emergency-overlay'

function MainView() {
  const { view } = useCgra()
  switch (view) {
    case 'form':
      return <FormState />
    case 'review':
      return <ReviewState />
    case 'result':
      return <ResultState />
    case 'signoff':
      return <SignoffState />
    default:
      return <DashboardState />
  }
}

function Shell() {
  const [navOpen, setNavOpen] = useState(false)

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-[100rem] px-3 py-4 sm:px-5 sm:py-6">
        <div className="flex flex-col gap-4">
          <PageHeader onOpenNav={() => setNavOpen(true)} />
          <ResponsibilityPanel />

          <div className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_20rem]">
            {/* Left nav — desktop */}
            <aside className="hidden lg:block">
              <div className="sticky top-4 rounded-2xl border border-border bg-card p-2.5">
                <p className="px-2 pb-2 pt-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Assessment sections
                </p>
                <div className="no-scrollbar max-h-[calc(100dvh-6rem)] overflow-y-auto">
                  <SectionNav />
                </div>
              </div>
            </aside>

            {/* Main content */}
            <main className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6">
              <MainView />
            </main>

            {/* Right context — xl only */}
            <aside className="hidden xl:block">
              <div className="sticky top-4 max-h-[calc(100dvh-2rem)] overflow-y-auto pr-0.5 no-scrollbar">
                <ContextPanel />
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {navOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-sm lg:hidden"
              onClick={() => setNavOpen(false)}
              aria-hidden
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm overflow-y-auto bg-card p-4 shadow-xl lg:hidden"
              role="dialog"
              aria-label="Assessment sections"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-navy">Assessment sections</p>
                <button
                  type="button"
                  onClick={() => setNavOpen(false)}
                  aria-label="Close navigation"
                  className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                >
                  <X className="size-4" />
                </button>
              </div>
              <SectionNav onNavigate={() => setNavOpen(false)} />
              <div className="mt-4 border-t border-border pt-4">
                <ContextPanel />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <EmergencyOverlay />
    </div>
  )
}

export function CgraApp() {
  return (
    <CgraProvider>
      <Shell />
    </CgraProvider>
  )
}
