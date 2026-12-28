import Footer from '@/components/Layout/Footer'
import Navbar from '@/components/Navbar'
import ChatBot from '@/components/ChatBot'
import { ScrollProgress } from '@/components/motion/MotionProvider'
import React from 'react'

export default function PublicLayout({children} : {children : React.ReactNode}) {
  return (
    <div className="relative flex flex-col min-h-screen">
      {/* Faint vertical lines framing the 1200px container on desktop */}
      <div aria-hidden className="page-rails" />
      <ScrollProgress />
      <Navbar />
      <main className="relative flex-1">
        {children}
      </main>
      <Footer />
      <ChatBot />
    </div>
  )
}
