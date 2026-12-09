import { useState } from 'react';
import { MessageCircle, Utensils } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useManager } from '../context/ManagerContext';
import {
  buildWhatsappUrl,
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuCategoryKey,
} from '../data/vitaminalData';
import { ManagerPhotoAction } from './ManagerPhotoAction';
import { Reveal } from './Reveal';
import { SafeImage } from './SafeImage';

export function MenuSection() {
  const { getOptionalPhotoUrl } = useManager();
  const [activeCategory, setActiveCategory] = useState<MenuCategoryKey>('todos');

  const filteredItems =
    activeCategory === 'todos'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="menu"
      className="scroll-mt-20 border-b border-[#542C39]/12 bg-[#FDFBF9] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wider text-[var(--brand-accent)] uppercase">
              Carta &amp; Especialidades
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--brand-primary-dark)] sm:text-4xl [text-wrap:balance]">
              Do café Delta pela manhã ao leitão de sábado.
            </h2>
            <p className="mt-3 text-base text-[#433037]">
              Explore as categorias reais do Vitaminal. Para confirmar pratos do
              dia, tábuas de catering ou preços atualizados, fale connosco pelo
              WhatsApp.
            </p>
          </div>

          <motion.a
            href={buildWhatsappUrl(
              'Olá! Gostaria de consultar os preços e a ementa atualizada do restaurante Vitaminal.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border-2 border-[var(--brand-primary)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-tint-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            <MessageCircle
              className="h-4 w-4 text-[var(--brand-accent)]"
              aria-hidden="true"
            />
            <span>Pedir Ementa Completa</span>
          </motion.a>
        </Reveal>

        {/* Animated Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Categorias do menu"
          className="mt-8 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {MENU_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.key;
            return (
              <button
                key={category.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category.key)}
                className={`relative min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] ${
                  isActive
                    ? 'text-white'
                    : 'bg-[var(--brand-tint-accent)] text-[#433037] hover:text-[var(--brand-primary-dark)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="menuCategoryHighlight"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[var(--brand-primary)] shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{category.label}</span>
              </button>
            );
          })}
        </div>

        {/* Menu Grid with Smooth Transitions */}
        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => {
              const slotId = `menu:${item.id}`;
              const resolvedImage = getOptionalPhotoUrl(slotId, item.image);
              const itemWhatsappHref = buildWhatsappUrl(
                `Olá! Gostaria de saber o preço e disponibilidade de "${item.name}" no Vitaminal.`
              );

              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#542C39]/12 bg-white shadow-xs transition-shadow duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div>
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--brand-tint-accent)]">
                      {resolvedImage ? (
                        <SafeImage
                          src={resolvedImage}
                          fallbackSrc={item.image}
                          alt={item.imageAlt || item.name}
                          fallbackLabel={item.name}
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full flex-col justify-between p-6"
                          style={{
                            background:
                              'linear-gradient(135deg, var(--brand-tint-accent) 0%, var(--brand-tint-primary) 100%)',
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold tracking-wide text-[var(--brand-primary)] uppercase">
                              {item.categoryLabel}
                            </span>
                            <Utensils
                              className="h-5 w-5 text-[var(--brand-accent)]"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="font-display text-2xl font-bold tracking-tight text-[var(--brand-primary-dark)]">
                            {item.name}
                          </p>
                        </div>
                      )}

                      <div className="absolute top-3 right-3 z-10">
                        <ManagerPhotoAction
                          slotId={slotId}
                          label={item.name}
                          compact
                        />
                      </div>
                    </div>

                    <div className="p-5 sm:p-6">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#6F5961]">
                        <span>{item.categoryLabel}</span>
                        {item.dietaryNote && (
                          <>
                            <span aria-hidden="true" className="text-[var(--brand-accent)]">
                              ·
                            </span>
                            <span className="text-[var(--brand-primary)]">
                              {item.dietaryNote}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#231419]">
                        {item.name}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-[#4E3A41]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-[#542C39]/10 px-5 py-4 sm:px-6">
                    <span className="text-sm font-medium text-[#4E3A41]">
                      {item.priceLabel}
                    </span>
                    <a
                      href={itemWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-[var(--brand-accent)] transition-colors hover:text-[var(--brand-accent-hover)] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-accent)]"
                    >
                      Consultar preço
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
