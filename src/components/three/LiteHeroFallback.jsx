import React from 'react';

// Lightweight CSS-animated fallback used when WebGL is disabled,
// reduced-motion is preferred, or the device signals Save-Data.
export default function LiteHeroFallback() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <img
        src="/images/almonds.jpg"
        alt=""
        className="drift-a absolute right-[6%] top-[18%] w-36 sm:w-48 lg:w-56 aspect-[4/3] object-cover rounded-[1.5rem] shadow-2xl border border-[#fff6e6]/30"
      />
      <img
        src="/images/pistachios.jpg"
        alt=""
        className="drift-b absolute right-[26%] top-[44%] w-32 sm:w-44 lg:w-52 aspect-[4/3] object-cover rounded-[1.5rem] shadow-2xl border border-[#fff6e6]/30"
      />
      <img
        src="/images/cashews.jpg"
        alt=""
        className="drift-a hidden sm:block absolute right-[8%] bottom-[16%] w-36 lg:w-48 aspect-[4/3] object-cover rounded-[1.5rem] shadow-2xl border border-[#fff6e6]/30"
        style={{ animationDelay: '-2.2s' }}
      />
      <img
        src="/images/walnuts.jpg"
        alt=""
        className="drift-b hidden lg:block absolute right-[30%] top-[14%] w-40 aspect-[4/3] object-cover rounded-[1.5rem] shadow-2xl border border-[#fff6e6]/30"
        style={{ animationDelay: '-1.5s' }}
      />
    </div>
  );
}
