import React from 'react';
import { Phone, MapPin, Lock } from 'lucide-react';
import { StoreSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  settings: StoreSettings;
  onNavigateAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigateAdmin }) => {
  const cleanPhone = settings.phone.replace(/\s+/g, '');

  return (
    <footer className="bg-[#171717] text-[#FFF8EF] pb-20 md:pb-0 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <BrandLogo variant="light" showHindi className="mb-4" />
            <p className="text-sm text-[#FFF8EF]/70 leading-relaxed max-w-xs">
              Chinese takeaway, fast food, crispy rolls, breakfast and late-night delivery in Teliarganj &amp; Govindpur, Prayagraj.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#FFC857] mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#FFF8EF]/78">
              <li>
                <a href="#home" className="hover:text-white transition-colors">Home</a>
              </li>
              <li>
                <a href="#categories" className="hover:text-white transition-colors">Categories</a>
              </li>
              <li>
                <a href="#menu" className="hover:text-white transition-colors">Our Menu</a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-white transition-colors">Food Gallery</a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-white transition-colors">Google Reviews</a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition-colors">Location &amp; Hours</a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#FFC857] mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-[#FFF8EF]/78">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F47B20] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F47B20] shrink-0" />
                <a href={`tel:${cleanPhone}`} className="hover:text-white transition-colors tabular-nums">
                  {settings.phone}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-[#FFC857] mb-4">Opening Hours</h3>
            <p className="text-sm text-[#FFF8EF]/78 leading-relaxed">
              Tuesday – Sunday<br />
              <span className="text-[#FFF8EF] font-medium tabular-nums">7:00 PM – 3:00 AM</span>
            </p>
            <p className="text-sm text-[#FFF8EF]/65 mt-2">Monday: Closed</p>

            {(settings.instagramUrl || settings.facebookUrl) && (
              <div className="flex items-center gap-4 mt-5 text-sm">
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFC857] hover:underline"
                  >
                    Instagram
                  </a>
                )}
                {settings.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FFC857] hover:underline"
                  >
                    Facebook
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FFF8EF]/60">
          <p>
            © {new Date().getFullYear()} {settings.businessName} ({settings.hindiName}). All rights reserved.
          </p>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="inline-flex items-center gap-1.5 text-[#FFF8EF]/70 hover:text-[#FFC857] transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin Dashboard</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
