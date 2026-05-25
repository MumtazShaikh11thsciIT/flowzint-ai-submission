import { Heart, Sparkles, Camera, Music, Flower2, CalendarHeart } from 'lucide-react';
import { ChatWidget } from '@/components/chat/ChatWidget';

const services = [
  {
    icon: Heart,
    title: 'Wedding Decoration',
    description: 'Breathtaking setups with floral arrangements, lighting, and bespoke design elements.',
  },
  {
    icon: Sparkles,
    title: 'Theme Consultation',
    description: 'From royal elegance to rustic charm, we craft a theme that reflects your love story.',
  },
  {
    icon: Camera,
    title: 'Venue Styling',
    description: 'Transform any venue into a stunning backdrop for your most cherished moments.',
  },
  {
    icon: Music,
    title: 'Reception Planning',
    description: 'Seamless coordination of entertainment, dining, and celebration experiences.',
  },
  {
    icon: Flower2,
    title: 'Mehendi & Haldi',
    description: 'Vibrant, colorful setups that bring tradition and joy to pre-wedding celebrations.',
  },
  {
    icon: CalendarHeart,
    title: 'Complete Planning',
    description: 'End-to-end wedding management so you can focus on celebrating, not stressing.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-ivory dark:bg-[#1a1a2e]">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center min-h-[80vh] px-6 py-20 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-rose-gold/5 to-blush/10 dark:from-gold/5 dark:via-transparent dark:to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Sparkles className="w-5 h-5 text-gold" />
            <span className="text-sm font-medium uppercase tracking-widest text-gold">
              Premium Wedding Services
            </span>
            <Sparkles className="w-5 h-5 text-gold" />
          </div>
          <h1 className="font-heading text-5xl md:text-7xl font-bold text-charcoal dark:text-ivory leading-tight mb-6">
            Shan Wedding Planner
          </h1>
          <p className="font-heading text-xl md:text-2xl text-rose-gold dark:text-blush italic mb-4">
            Creating Unforgettable Celebrations
          </p>
          <p className="text-base md:text-lg text-charcoal/70 dark:text-ivory/70 max-w-xl mx-auto leading-relaxed">
            We bring your wedding dreams to life with elegant designs, meticulous planning,
            and personalized touches that make every moment extraordinary.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-ivory dark:from-[#1a1a2e] to-transparent" />
      </section>

      {/* Services Section */}
      <section className="px-6 py-20 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-heading text-3xl md:text-4xl font-semibold text-charcoal dark:text-ivory mb-4">
            Our Services
          </h2>
          <p className="text-charcoal/60 dark:text-ivory/60 max-w-md mx-auto">
            Every detail matters. We offer comprehensive services to make your celebration perfect.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <div
              key={service.title}
              className="p-6 rounded-2xl border border-gold/20 bg-white/60 dark:bg-charcoal/20 backdrop-blur-sm hover:shadow-lg hover:border-gold/40 transition-all"
            >
              <service.icon className="w-8 h-8 text-gold mb-4" />
              <h3 className="font-heading text-lg font-semibold text-charcoal dark:text-ivory mb-2">
                {service.title}
              </h3>
              <p className="text-sm text-charcoal/70 dark:text-ivory/70 leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto bg-gradient-to-br from-gold/10 to-rose-gold/10 dark:from-gold/5 dark:to-rose-gold/5 rounded-3xl p-10 border border-gold/20">
          <Heart className="w-10 h-10 text-rose-gold mx-auto mb-4" />
          <h2 className="font-heading text-2xl md:text-3xl font-semibold text-charcoal dark:text-ivory mb-4">
            Ready to Plan Your Dream Event?
          </h2>
          <p className="text-charcoal/70 dark:text-ivory/70 mb-6">
            Chat with our AI assistant to get started. Share your vision and
            we&apos;ll help make it a reality.
          </p>
          <p className="text-sm text-gold font-medium">
            Click the chat button to begin your journey
          </p>
        </div>
      </section>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  );
}
