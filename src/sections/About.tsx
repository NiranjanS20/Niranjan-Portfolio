import { Accent } from '@/components/common/Accent'
import { Display } from '@/components/common/Display'
import { Doodle } from '@/components/common/Doodles'
import { GlassCard } from '@/components/common/GlassCard'
import { HiddenFish } from '@/components/common/HiddenFish'
import { Scribble } from '@/components/common/Scribble'

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <Doodle
        variant="snowflake"
        size={44}
        className="absolute top-6 right-8 -rotate-12"
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
        <GlassCard as="article" className="flex flex-col justify-center p-6 sm:p-8">
          <Display
            as="h2"
            id="about-heading"
            shadow
            className="text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl"
            style={{ color: 'var(--theme-text-primary)' }}
          >
            About{' '}
            <Scribble>
              <Accent>Me</Accent>
            </Scribble>
          </Display>
          <p
            className="mt-4 text-sm leading-relaxed sm:text-base"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            Passionate about growth, coding, and continuous learning. I enjoy
            turning ideas into working products, from full stack applications to
            machine learning systems. I recently interned as a Software
            Engineering Intern at Zeu, building customer and shopkeeper apps for
            a hyperlocal commerce platform.
          </p>
        </GlassCard>

        <GlassCard
          as="article"
          aria-label="Profile snippet"
          className="flex flex-col overflow-hidden"
        >
          <div
            className="flex items-center justify-between border-b px-4 py-3"
            style={{ borderColor: 'var(--theme-glass-border)' }}
          >
            <div className="flex items-center gap-2" aria-hidden="true">
              <span className="size-3 rounded-full bg-[#ff5f56]" />
              <span className="size-3 rounded-full bg-[#ffbd2e]" />
              <span className="size-3 rounded-full bg-[#27c93f]" />
            </div>
            <span
              className="font-mono text-xs font-medium"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              niranjan.ts
            </span>
          </div>

          <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-relaxed sm:p-5 sm:text-[13px] xl:text-sm">
            <code>
              <span className="text-violet-700 dark:text-violet-300">const</span>{' '}
              <span className="text-sky-800 dark:text-sky-300">niranjan</span>{' '}
              <span className="text-slate-700 dark:text-slate-300">= &#123;</span>
              {'\n'}
              {'  '}
              <span className="text-slate-800 dark:text-sky-200">role</span>
              <span className="text-slate-700 dark:text-slate-300">:     </span>
              <span className="text-emerald-700 dark:text-emerald-300">
                &quot;Computer Engineering Student&quot;
              </span>
              <span className="text-slate-700 dark:text-slate-300">,</span>
              {'\n'}
              {'  '}
              <span className="text-slate-800 dark:text-sky-200">college</span>
              <span className="text-slate-700 dark:text-slate-300">:  </span>
              <span className="text-emerald-700 dark:text-emerald-300">
                &quot;Fr. CRCE, Mumbai&quot;
              </span>
              <span className="text-slate-700 dark:text-slate-300">,</span>
              {'\n'}
              {'  '}
              <span className="text-slate-800 dark:text-sky-200">cgpa</span>
              <span className="text-slate-700 dark:text-slate-300">:     </span>
              <span className="text-amber-700 dark:text-amber-300">
                &quot;8.86 / 10.0&quot;
              </span>
              <span className="text-slate-700 dark:text-slate-300">,</span>
              {'\n'}
              {'  '}
              <span className="text-slate-800 dark:text-sky-200">focus</span>
              <span className="text-slate-700 dark:text-slate-300">:    [</span>
              <span className="text-emerald-700 dark:text-emerald-300">
                &quot;Full Stack&quot;
              </span>
              <span className="text-slate-700 dark:text-slate-300">, </span>
              <span className="text-emerald-700 dark:text-emerald-300">
                &quot;Machine Learning&quot;
              </span>
              <span className="text-slate-700 dark:text-slate-300">, </span>
              <span className="text-emerald-700 dark:text-emerald-300">
                &quot;System Design&quot;
              </span>
              <span className="text-slate-700 dark:text-slate-300">],</span>
              {'\n'}
              {'  '}
              <span className="text-slate-800 dark:text-sky-200">motto</span>
              <span className="text-slate-700 dark:text-slate-300">:    </span>
              <span className="text-emerald-700 dark:text-emerald-300">
                &quot;Learning by doing — always.&quot;
              </span>
              <span className="text-slate-700 dark:text-slate-300">,</span>
              {'\n'}
              <span className="text-slate-700 dark:text-slate-300">&#125;;</span>
            </code>
          </pre>
        </GlassCard>
      </div>
      <HiddenFish
        fishId="about"
        className="absolute right-4 bottom-4 sm:right-6 sm:bottom-6"
      />
    </section>
  )
}
