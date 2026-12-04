"use client";

import { useEffect, useState } from "react";

const hyderabad = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function HyderabadClock() {
  const [now, setNow] = useState<Date>();

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span>
      <span className="sr-only">Local time in Hyderabad </span>
      <time dateTime={now?.toISOString()}>{now ? hyderabad.format(now) : "--:--:--"}</time> IST
    </span>
  );
}
