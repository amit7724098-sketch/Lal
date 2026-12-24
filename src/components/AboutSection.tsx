import React from 'react';
import { motion } from 'framer-motion';
import { Bike, ChefHat, Flame, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
import { StoreSettings } from '../types';

interface AboutSectionProps {
  settings: StoreSettings;
}

const HIGHLIGHTS = [
  {
    icon: Flame,
    title: 'Delicious Food',
    desc: 'Known locally for chilli chicken, crispy rolls, wok noodles and burnt garlic fried rice.',
  },
  {
    icon: ChefHat,
    title: 'Fresh Preparation',
    desc: 'Every bowl and roll is cooked fresh on order for late-evening and midnight cravings.',
  },
  {
    icon: ShieldCheck,
    title: 'Great Taste',
    desc: 'Balanced Indo-Chinese sauces, crisp veggies and generous seasoning across the menu.',
  },
  {
    icon: Wallet,
    title: 'Budget-Friendly Options',
    desc: 'Generous portions priced around ₹1–₹200 per person as listed on Google.',
  },
  {
    icon: ShoppingBag,
    title: 'Convenient Pickup',
    desc: 'Quick kerbside pickup right from Mahaveerpuri Shivkuti Road in Teliarganj.',
  },
  {
    icon: Bike,
    title: 'Delivery Availability',
    desc: 'No-contact delivery available across nearby Govindpur and Teliarganj areas.',
  },
];

export const AboutSection: React.FC<AboutSectionProps> = ({ settings }) => {
  return (
    <section id="about" className="py-16 sm:py-22 bg-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#B51F24] mb-1.5">Why choose Laal&apos;s Kitchen</p>
            <h2
              className="font-display font-bold text-[#171717] tracking-tight leading-tight mb-5"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', textWrap: 'balance' }}
            >
              Bold flavour built for Teliarganj nights
            </h2>
            <p className="text-sm sm:text-base text-[#4A3E37] leading-relaxed mb-6">
              {settings.aboutText}
            </p>
            <div className="pt-5 border-t border-[#241A15]/10 grid grid-cols-2 gap-6">
              <div>
                <p className="font-display text-3xl font-bold text-[#B51F24] tabular-nums">4.7/5</p>
                <p className="text-xs text-[#5C4E46] mt-1">Google Rating</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-[#171717] tabular-nums">62</p>
                <p className="text-xs text-[#5C4E46] mt-1">Google Reviews</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                  className="flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#B51F24]/10 text-[#B51F24] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#171717] mb-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#5C4E46] leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
