import { Link } from 'react-router-dom';
import { ArrowRight, Gift, Heart, Leaf, Package, Sparkles, Star } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Button } from '../components/ui/Button';
import { FlowerDecor, YarnBallDecor } from '../components/craft/Decorations';

const highlights = [
  {
    icon: Heart,
    title: 'Handmade With Care',
    text: 'Every CraftBerry piece is shaped by hand in small batches, so each one carries real warmth and character.',
  },
  {
    icon: Gift,
    title: 'Thoughtful Gifting',
    text: 'From keepsakes to cozy crafts, our creations are designed to feel personal, memorable, and easy to love.',
  },
  {
    icon: Package,
    title: 'Smooth Shopping',
    text: 'Browse beautifully, order simply, and track your handmade order with a calm, customer-friendly experience.',
  },
];

const promises = [
  'Small-batch craftsmanship, never mass produced',
  'Honest pricing and simple ordering',
  'Made-to-delight gifts for everyday moments and celebrations',
];

export default function Home() {
  useDocumentTitle('Handmade With Heart');
  const reduceMotion = useReducedMotion();

  const fadeUp = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: reduceMotion ? 0 : 0.55, delay, ease: 'easeOut' as const },
  });

  return (
    <div className="overflow-hidden">
      <section className="relative px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-16">
        <FlowerDecor size={76} petal="#F5C3D1" className="absolute left-[4%] top-12 hidden animate-sway lg:block" />
        <FlowerDecor size={56} petal="#DDD0F0" className="absolute right-[6%] top-28 hidden animate-float xl:block" />
        <YarnBallDecor className="absolute bottom-10 right-[4%] hidden h-28 w-28 opacity-70 animate-float xl:block" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <motion.div {...fadeUp(0)} className="text-center lg:text-left">
            <span className="pill border border-berry-200 bg-berry-50 text-berry-600">
              <Sparkles className="h-3.5 w-3.5" /> A handmade brand made to feel special
            </span>
            <p className="mt-6 font-script text-3xl text-berry-500 sm:text-4xl">welcome to CraftBerry</p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.1] text-cocoa-800 sm:text-5xl lg:text-6xl">
              Little handmade treasures,{' '}
              <span className="italic text-berry-500 handmade-underline">crafted with heart</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-cocoa-600 sm:text-lg lg:mx-0">
              CraftBerry is a cozy handmade studio where every creation is designed to feel warm, personal, and beautifully made.
              We turn simple materials into meaningful gifts you can be proud to give.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link to="/products">
                <motion.div whileHover={reduceMotion ? undefined : { y: -2, scale: 1.01 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
                  <Button size="lg" icon={<ArrowRight className="h-5 w-5" />}>Shop Now</Button>
                </motion.div>
              </Link>
              <Link to="/about">
                <motion.div whileHover={reduceMotion ? undefined : { y: -2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
                  <Button size="lg" variant="outline" icon={<Heart className="h-5 w-5" />}>Our Story</Button>
                </motion.div>
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-semibold text-cocoa-600 lg:justify-start">
              <span className="inline-flex items-center gap-2"><Star className="h-4 w-4 text-amber-400" /> Thoughtful handmade gifts</span>
              <span className="inline-flex items-center gap-2"><Leaf className="h-4 w-4 text-sage-600" /> Small-batch & personal</span>
            </div>
          </motion.div>

          <motion.div
            {...fadeUp(0.12)}
            className="relative mx-auto w-full max-w-lg"
          >
            <div className="absolute -left-4 -top-4 h-full w-full rotate-[-4deg] rounded-4xl bg-lavender-100" aria-hidden="true" />
            <div className="absolute -bottom-4 -right-4 h-full w-full rotate-[4deg] rounded-4xl bg-peach-100" aria-hidden="true" />
            <motion.div
              className="paper-card relative overflow-hidden p-5 sm:p-7"
              whileHover={reduceMotion ? undefined : { rotate: 0, scale: 1.01 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
            >
              <div className="rounded-3xl bg-cream-100 p-8 text-center sm:p-10">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-berry-50 text-berry-500 shadow-soft">
                  <Heart className="h-10 w-10" />
                </div>
                <p className="mt-6 font-display text-3xl font-semibold text-cocoa-800">Made by hand.</p>
                <p className="mt-2 font-script text-3xl text-berry-500">Given with love.</p>
                <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-cocoa-600">
                  A warm little brand built around creativity, care, and gifts that feel truly special.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-berry-50 px-4 py-3">
                <p className="font-script text-xl text-berry-600">crafted slowly, cherished deeply</p>
                <FlowerDecor size={34} />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <motion.div {...fadeUp(0)} className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Why CraftBerry</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-cocoa-800 sm:text-4xl">A brand built on warmth, detail, and delight</h2>
          <p className="mt-4 text-sm leading-relaxed text-cocoa-600 sm:text-base">
            CraftBerry brings together handmade charm and a smooth shopping experience, so finding a meaningful gift feels as lovely as receiving one.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, text }, index) => (
            <motion.div
              key={title}
              {...fadeUp(index * 0.08)}
              whileHover={reduceMotion ? undefined : { y: -6 }}
              className="paper-card p-7 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-berry-50 text-berry-500">
                <Icon className="h-7 w-7" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-semibold text-cocoa-800">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-cocoa-600">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div {...fadeUp(0)} className="paper-card p-8 sm:p-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-lavender-600">Our Mission</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-cocoa-800">Making handmade feel modern, joyful, and trustworthy</h2>
            <p className="mt-4 text-sm leading-relaxed text-cocoa-600 sm:text-base">
              Our mission is to celebrate handmade artistry while giving customers a beautiful, easy shopping experience.
              Every CraftBerry creation is meant to bring a little more care, color, and connection into everyday life.
            </p>
          </motion.div>

          <motion.div {...fadeUp(0.08)} className="paper-card p-8 sm:p-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">The CraftBerry Experience</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-cocoa-800">Simple to browse. Lovely to gift.</h2>
            <ul className="mt-5 space-y-3">
              {promises.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-cocoa-600">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-berry-50 text-berry-500">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pb-20">
        <motion.div
          {...fadeUp(0)}
          className="paper-card relative overflow-hidden px-6 py-10 text-center sm:px-10 sm:py-14"
        >
          <FlowerDecor size={52} petal="#F5C3D1" className="absolute left-6 top-6 hidden animate-sway sm:block" />
          <FlowerDecor size={44} petal="#DDD0F0" className="absolute bottom-6 right-6 hidden animate-float sm:block" />
          <p className="font-script text-3xl text-berry-500">Ready to find something special?</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-cocoa-800 sm:text-4xl">Discover the handmade world of CraftBerry</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-cocoa-600 sm:text-base">
            Explore our collection and pick a creation that feels just right for you or someone you love.
          </p>
          <div className="mt-8 flex justify-center">
            <Link to="/products">
              <motion.div whileHover={reduceMotion ? undefined : { y: -2, scale: 1.01 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
                <Button size="lg" icon={<ArrowRight className="h-5 w-5" />}>Shop Now</Button>
              </motion.div>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

