import React from 'react';
import { Clock, ExternalLink, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { ORDERED_DAYS, LiveHoursStatus } from '../lib/hours';
import { StoreSettings } from '../types';

interface LocationHoursSectionProps {
  settings: StoreSettings;
  hoursStatus: LiveHoursStatus;
}

export const LocationHoursSection: React.FC<LocationHoursSectionProps> = ({
  settings,
  hoursStatus,
}) => {
  const cleanPhone = settings.phone.replace(/\s+/g, '');
  const whatsappClean = (settings.whatsappNumber || '').replace(/[^0-9]/g, '');
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    settings.address
  )}`;
  const mapQuery = encodeURIComponent(settings.plusCode || settings.address);
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="contact" className="py-16 sm:py-22 bg-[#F7EDE0] border-t border-[#241A15]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-sm font-medium text-[#B51F24] mb-1.5">Visit or call us</p>
          <h2
            className="font-display font-bold text-[#171717] tracking-tight"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)' }}
          >
            Opening Hours &amp; Location
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Opening Hours card */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#241A15]/10 p-6 sm:p-7 flex flex-col">
            <div className="flex items-start justify-between gap-4 pb-5 mb-5 border-b border-[#241A15]/10">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
                  <Clock className="w-4 h-4 text-[#B51F24]" />
                  <span>Weekly Hours (Prayagraj, IST)</span>
                </div>
                <p className="text-xs text-[#6B5B51] mt-1 tabular-nums">
                  Current time: {hoursStatus.localTimeFormatted} IST
                </p>
              </div>
              <div className="text-right shrink-0">
                <p
                  className={`text-sm font-bold ${
                    hoursStatus.isOpen ? 'text-[#1E6B3A]' : 'text-[#B51F24]'
                  }`}
                >
                  {hoursStatus.statusText}
                </p>
                <p className="text-[11px] text-[#6B5B51] mt-0.5">{hoursStatus.detailText}</p>
              </div>
            </div>

            <ul className="divide-y divide-[#241A15]/8 flex-1">
              {ORDERED_DAYS.map((day) => {
                const sched = settings.hours[day.key];
                const isToday = hoursStatus.todayKey === day.key;
                const isActiveShift = hoursStatus.activeShiftDayKey === day.key;
                return (
                  <li
                    key={day.key}
                    className={`py-2.5 flex items-center justify-between text-sm ${
                      isToday || isActiveShift ? 'font-bold text-[#171717]' : 'text-[#4A3E37]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{day.label}</span>
                      {isActiveShift && hoursStatus.activeShiftDayKey !== hoursStatus.todayKey && (
                        <span className="text-[11px] font-medium text-[#1E6B3A]">
                          (overnight shift active)
                        </span>
                      )}
                      {isToday && (
                        <span className="text-[11px] font-medium text-[#B51F24]">(Today)</span>
                      )}
                    </span>
                    <span
                      className={`tabular-nums ${
                        sched?.closed ? 'text-[#B51F24]' : 'text-[#171717]'
                      }`}
                    >
                      {sched?.closed ? 'Closed' : sched?.label || `${sched?.open} – ${sched?.close}`}
                    </span>
                  </li>
                );
              })}
            </ul>

            <p className="mt-5 pt-4 border-t border-[#241A15]/8 text-xs text-[#6B5B51] leading-relaxed">
              Late-night hours run past midnight until 3:00 AM the following morning (Tue–Sun). Monday is closed, so early Tuesday AM hours are closed.
            </p>
          </div>

          {/* Contact details & Interactive Google Map embed */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#241A15]/10 overflow-hidden flex flex-col">
            <div className="aspect-[16/9] lg:aspect-auto lg:h-72 w-full bg-[#EAE0D3] relative">
              <iframe
                title="Laal's Kitchen Location Map in Teliarganj, Prayagraj"
                src={mapEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#B51F24] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display text-base font-bold text-[#171717]">
                      {settings.businessName} ({settings.hindiName})
                    </p>
                    <p className="text-sm text-[#4A3E37] leading-relaxed mt-0.5">
                      {settings.address}
                    </p>
                    {settings.plusCode && (
                      <p className="text-xs text-[#6B5B51] mt-1">Plus Code: {settings.plusCode}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-[#4A3E37]">
                  <Phone className="w-4 h-4 text-[#B51F24] shrink-0" />
                  <a
                    href={`tel:${cleanPhone}`}
                    className="font-semibold text-[#171717] hover:text-[#B51F24] transition-colors tabular-nums"
                  >
                    {settings.phone}
                  </a>
                  <span aria-hidden="true" className="text-[#241A15]/25">·</span>
                  <span>Kerbside Pickup &amp; No-contact Delivery</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#B51F24] hover:bg-[#8E161A] text-[#FFF8EF] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Directions</span>
                </a>
                <a
                  href={`tel:${cleanPhone}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171717] hover:bg-[#2C2825] text-[#FFF8EF] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </a>
                {whatsappClean ? (
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#1E6B3A] text-[#1E6B3A] hover:bg-[#1E6B3A] hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                ) : (
                  <a
                    href={settings.googleReviewsUrl || directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#241A15]/15 text-[#171717] hover:bg-[#F7EDE0] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open in Maps</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
