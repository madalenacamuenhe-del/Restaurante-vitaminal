/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'motion/react';
import { ManagerProvider } from './context/ManagerContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutGallery } from './components/AboutGallery';
import { MenuSection } from './components/MenuSection';
import { ReservationSection } from './components/ReservationSection';
import { ContactFooter } from './components/ContactFooter';
import { ManagerModal } from './components/ManagerModal';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ManagerProvider>
        <div className="min-h-screen bg-[#FDFBF9] text-[#231419]">
          <Navbar />
          <main>
            <Hero />
            <AboutGallery />
            <MenuSection />
            <ReservationSection />
          </main>
          <ContactFooter />
          <ManagerModal />
        </div>
      </ManagerProvider>
    </MotionConfig>
  );
}
