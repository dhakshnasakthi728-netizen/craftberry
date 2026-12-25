import { Link } from 'react-router-dom';
import { Flower2, Heart, Scissors, Sparkles } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Button } from '../components/ui/Button';
import { CrochetDivider, FlowerDecor, YarnBallDecor } from '../components/craft/Decorations';
import { Footer } from '../components/layout/Footer';

export default function About() {
  useDocumentTitle('About Us');
  return (
    <div>
      <section className="relative overflow-hidden px-4 py-14 sm:px-6">
        <FlowerDecor size={68} className="absolute right-[6%] top-10 hidden animate-sway lg:block" />
        <YarnBallDecor className="absolute bottom-8 left-[4%] hidden h-24 w-24 opacity-60 animate-float xl:block" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-berry-500">Our Story</p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-cocoa-800 sm:text-5xl">
              A little studio full of <span className="italic text-berry-500 handmade-underline">yarn, petals &amp; heart</span>
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-cocoa-600 sm:text-base">
              CRAFTBERRY began with a simple belief: a gift feels special when you can sense the hands that made it. What started as a few crochet flowers for friends has grown into a cozy handmade studio offering bouquets, resin keepsakes, jewellery, home decor and personalized surprises.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-cocoa-600 sm:text-base">
              We work in small batches so every piece gets the time, patience and love it deserves. Nothing here is mass produced â€” every loop, petal and brushstroke is placed by hand.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/shop"><Button icon={<Flower2 className="h-4 w-4" />}>Explore Our Shop</Button></Link>
              <Link to="/contact"><Button variant="outline" icon={<Heart className="h-4 w-4" />}>Say Hello</Button></Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="/art/product-05.svg" alt="Personalized yarn wall hanging" className="aspect-square w-full rounded-3xl object-cover shadow-card" />
            <img src="/art/product-13.svg" alt="Little hearts gift box" className="mt-10 aspect-square w-full rounded-3xl object-cover shadow-card" />
          </div>
        </div>
      </section>

      <CrochetDivider />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading eyebrow="What We Believe" title="Made Slowly, Given Gladly" />
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: Scissors, title: 'Handmade, Always', text: 'Every product is crafted by hand in small batches. Tiny differences are part of its beauty and charm.' },
            { icon: Sparkles, title: 'Personal & Thoughtful', text: 'Names, initials, colours and little notes â€” we love making something that feels like it was made just for them.' },
            { icon: Heart, title: 'Honest & Simple', text: 'Transparent prices, Cash on Delivery and friendly WhatsApp support. No confusing checkout, no hidden fees.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="paper-card p-7 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-berry-50 text-berry-500"><Icon className="h-7 w-7" /></div>
              <h3 className="mt-4 font-display text-xl font-semibold text-cocoa-800">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cocoa-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="paper-card flex flex-col items-center justify-between gap-6 p-8 text-center sm:flex-row sm:text-left sm:p-10">
          <div>
            <p className="font-script text-2xl text-berry-500">Have something special in mind?</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-cocoa-800 sm:text-3xl">Let's make it together ðŸŒ¸</h2>
            <p className="mt-2 text-sm text-cocoa-600">Message us on WhatsApp to discuss custom colours, names or bulk handmade gifts.</p>
          </div>
          <Link to="/contact"><Button size="lg">Contact The Studio</Button></Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}


