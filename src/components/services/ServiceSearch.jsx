import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const DEBOUNCE_MS = 300;

// Search box with local state so typing stays instant, while the URL only
// updates after a short pause (debounced). The URL stays the source of truth
// for the actual search term (see ServicesPage).
export default function ServiceSearch({ value, onSearch }) {
  const [text, setText] = useState(value);
  const timerRef = useRef(null);
  const pushedRef = useRef(value);

  // Adopt URL changes that come from outside this box (Clear Filters,
  // browser back/forward) without clobbering text that is being typed,
  // because pushedRef only ever holds values this box has written itself.
  useEffect(() => {
    if (value !== pushedRef.current) {
      clearTimeout(timerRef.current);
      pushedRef.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function handleChange(event) {
    const next = event.target.value;
    setText(next);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      pushedRef.current = next;
      onSearch(next);
    }, DEBOUNCE_MS);
  }

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ash"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={text}
        onChange={handleChange}
        placeholder="Search for a service..."
        aria-label="Search for a service"
        className="h-11 w-full rounded-lg border-line bg-surface pl-10 pr-4 text-sm text-navy focus-visible:border-teal focus-visible:ring-teal/40 md:text-sm"
      />
    </div>
  );
}
