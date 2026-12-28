import { getWeatherMeta } from '../data/chile';

interface WeatherArtworkProps {
  code: number;
  isDay: boolean;
  size?: 'lg' | 'sm';
}

export function WeatherArtwork({ code, isDay, size = 'lg' }: WeatherArtworkProps) {
  const { category } = getWeatherMeta(code);
  const dims = size === 'lg' ? 'w-20 h-20 sm:w-24 sm:h-24' : 'w-6 h-6';

  if (size === 'sm') {
    return (
      <svg
        viewBox="0 0 32 32"
        className={dims}
        fill="none"
        aria-hidden="true"
      >
        {category === 'clear' && isDay && (
          <>
            <circle cx="16" cy="16" r="6" className="fill-amber-400" />
            <g className="stroke-amber-400" strokeWidth="2" strokeLinecap="round">
              <line x1="16" y1="4" x2="16" y2="7" />
              <line x1="16" y1="25" x2="16" y2="28" />
              <line x1="4" y1="16" x2="7" y2="16" />
              <line x1="25" y1="16" x2="28" y2="16" />
              <line x1="7.5" y1="7.5" x2="9.6" y2="9.6" />
              <line x1="22.4" y1="22.4" x2="24.5" y2="24.5" />
              <line x1="24.5" y1="7.5" x2="22.4" y2="9.6" />
              <line x1="9.6" y1="22.4" x2="7.5" y2="24.5" />
            </g>
          </>
        )}
        {category === 'clear' && !isDay && (
          <path
            d="M21.5 20.5a7.5 7.5 0 0 1-9.9-9.9 7.8 7.8 0 1 0 9.9 9.9Z"
            className="fill-indigo-400 dark:fill-indigo-300"
          />
        )}
        {category === 'partly-cloudy' && (
          <>
            {isDay ? (
              <circle cx="13" cy="12" r="5" className="fill-amber-400" />
            ) : (
              <path
                d="M15.5 14a4.5 4.5 0 0 1-5.8-5.8 4.8 4.8 0 1 0 5.8 5.8Z"
                className="fill-indigo-400 dark:fill-indigo-300"
              />
            )}
            <path
              d="M10 23h12.5a4 4 0 0 0 .5-7.95A5.5 5.5 0 0 0 12.2 14a4.5 4.5 0 0 0-2.2 9Z"
              className="fill-slate-400 dark:fill-slate-300"
            />
          </>
        )}
        {(category === 'cloudy' || category === 'fog') && (
          <path
            d="M8.5 22h14a4.2 4.2 0 0 0 .5-8.35A5.8 5.8 0 0 0 11.7 12.5a4.8 4.8 0 0 0-3.2 9.5Z"
            className="fill-slate-400 dark:fill-slate-400"
          />
        )}
        {(category === 'drizzle' || category === 'rain') && (
          <>
            <path
              d="M8.5 18.5h14a3.8 3.8 0 0 0 .5-7.55A5.2 5.2 0 0 0 12.3 10a4.4 4.4 0 0 0-3.8 8.5Z"
              className="fill-slate-400 dark:fill-slate-300"
            />
            <g className="stroke-sky-500 dark:stroke-sky-400" strokeWidth="2" strokeLinecap="round">
              <line x1="11.5" y1="22" x2="10" y2="26" />
              <line x1="16.5" y1="22" x2="15" y2="26" />
              <line x1="21.5" y1="22" x2="20" y2="26" />
            </g>
          </>
        )}
        {category === 'snow' && (
          <>
            <path
              d="M8.5 18.5h14a3.8 3.8 0 0 0 .5-7.55A5.2 5.2 0 0 0 12.3 10a4.4 4.4 0 0 0-3.8 8.5Z"
              className="fill-slate-400 dark:fill-slate-300"
            />
            <circle cx="11" cy="24" r="1.5" className="fill-sky-300" />
            <circle cx="16" cy="25.5" r="1.5" className="fill-sky-300" />
            <circle cx="21" cy="23.5" r="1.5" className="fill-sky-300" />
          </>
        )}
        {category === 'storm' && (
          <>
            <path
              d="M8.5 18h14a3.8 3.8 0 0 0 .5-7.55A5.2 5.2 0 0 0 12.3 9.5 4.4 4.4 0 0 0 8.5 18Z"
              className="fill-slate-500 dark:fill-slate-300"
            />
            <path
              d="M17.5 18.5 13 24h3.5l-1 4.5 5-6h-3.5l.5-4Z"
              className="fill-amber-400"
            />
          </>
        )}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 96 96"
      className={dims}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="moonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C7D2FE" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
        <linearGradient id="cloudFront" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="cloudDark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>

      {category === 'clear' && isDay && (
        <g>
          <circle cx="48" cy="48" r="28" fill="#F59E0B" className="animate-sun-glow" />
          <g className="animate-sun-spin" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round">
            <line x1="48" y1="10" x2="48" y2="18" />
            <line x1="48" y1="78" x2="48" y2="86" />
            <line x1="10" y1="48" x2="18" y2="48" />
            <line x1="78" y1="48" x2="86" y2="48" />
            <line x1="21.1" y1="21.1" x2="26.8" y2="26.8" />
            <line x1="69.2" y1="69.2" x2="74.9" y2="74.9" />
            <line x1="74.9" y1="21.1" x2="69.2" y2="26.8" />
            <line x1="26.8" y1="69.2" x2="21.1" y2="74.9" />
          </g>
          <circle cx="48" cy="48" r="20" fill="url(#sunGrad)" />
        </g>
      )}

      {category === 'clear' && !isDay && (
        <g>
          <circle cx="48" cy="48" r="26" fill="#6366F1" className="animate-sun-glow" />
          <path
            d="M62 59.5A20 20 0 0 1 36.5 34a20.5 20.5 0 1 0 25.5 25.5Z"
            fill="url(#moonGrad)"
          />
          <circle cx="66" cy="27" r="2.2" fill="#E0E7FF" className="animate-star-1" />
          <circle cx="74" cy="40" r="1.6" fill="#C7D2FE" className="animate-star-2" />
          <circle cx="28" cy="25" r="1.5" fill="#E0E7FF" className="animate-star-2" />
        </g>
      )}

      {category === 'partly-cloudy' && (
        <g>
          {isDay ? (
            <g>
              <circle cx="38" cy="36" r="16" fill="url(#sunGrad)" />
              <g className="animate-sun-glow">
                <circle cx="38" cy="36" r="21" fill="#FBBF24" />
              </g>
            </g>
          ) : (
            <g>
              <path
                d="M48 42A13 13 0 0 1 31.5 25.5 13.5 13.5 0 1 0 48 42Z"
                fill="url(#moonGrad)"
              />
              <circle cx="66" cy="24" r="1.8" fill="#E0E7FF" className="animate-star-1" />
            </g>
          )}
          <g className="animate-cloud-drift">
            <path
              d="M28 68h39a11 11 0 0 0 1.4-21.9A15.5 15.5 0 0 0 38.2 42 13 13 0 0 0 28 68Z"
              fill="url(#cloudFront)"
              className="drop-shadow-sm"
            />
          </g>
        </g>
      )}

      {(category === 'cloudy' || category === 'fog') && (
        <g>
          <g className="animate-cloud-drift-slow" opacity="0.65">
            <path
              d="M22 48h34a9 9 0 0 0 1-17.9A12.5 12.5 0 0 0 33 27a10.5 10.5 0 0 0-11 21Z"
              fill="url(#cloudDark)"
            />
          </g>
          <g className="animate-cloud-drift">
            <path
              d="M26 68h43a11.5 11.5 0 0 0 1.4-22.9A16 16 0 0 0 39 40.5 13.8 13.8 0 0 0 26 68Z"
              fill="url(#cloudFront)"
            />
          </g>
          {category === 'fog' && (
            <g stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" opacity="0.8">
              <line x1="24" y1="75" x2="62" y2="75" />
              <line x1="34" y1="82" x2="72" y2="82" />
            </g>
          )}
        </g>
      )}

      {(category === 'drizzle' || category === 'rain') && (
        <g>
          <g className="animate-cloud-drift">
            <path
              d="M24 56h44a11 11 0 0 0 1.2-21.9A15.2 15.2 0 0 0 39 30a13 13 0 0 0-15 26Z"
              fill="url(#cloudDark)"
            />
          </g>
          <g stroke="#38BDF8" strokeWidth={category === 'drizzle' ? '2.5' : '3.2'} strokeLinecap="round">
            <line x1="35" y1="62" x2="32" y2={category === 'drizzle' ? '69' : '74'} className="animate-rain-1" />
            <line x1="49" y1="62" x2="46" y2={category === 'drizzle' ? '69' : '74'} className="animate-rain-2" />
            <line x1="63" y1="62" x2="60" y2={category === 'drizzle' ? '69' : '74'} className="animate-rain-3" />
          </g>
        </g>
      )}

      {category === 'snow' && (
        <g>
          <g className="animate-cloud-drift">
            <path
              d="M24 56h44a11 11 0 0 0 1.2-21.9A15.2 15.2 0 0 0 39 30a13 13 0 0 0-15 26Z"
              fill="url(#cloudFront)"
            />
          </g>
          <g fill="#7DD3FC">
            <circle cx="34" cy="64" r="3" className="animate-snow-1" />
            <circle cx="48" cy="64" r="2.6" className="animate-snow-2" />
            <circle cx="62" cy="64" r="3" className="animate-snow-3" />
          </g>
        </g>
      )}

      {category === 'storm' && (
        <g>
          <g className="animate-cloud-drift">
            <path
              d="M24 54h44a11 11 0 0 0 1.2-21.9A15.2 15.2 0 0 0 39 28a13 13 0 0 0-15 26Z"
              fill="url(#cloudDark)"
            />
          </g>
          <path
            d="M52 54 41 69h9l-3 14 14-17h-9l0-12Z"
            fill="#FBBF24"
            className="animate-bolt"
          />
        </g>
      )}
    </svg>
  );
}
