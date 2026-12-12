const UPPER_LEAF_PATH =
  "M23.5 2L12 13.5C7.8 17.7 7.6 24.4 11.7 27.9C12.5 28.5 13.3 29 14.2 29.3L23.2 20.3C26.9 16.6 27.9 8.6 23.5 2Z";
const LOWER_LEAF_PATH =
  "M5.4 37.8C2.1 30.9 4.5 22.1 11.4 18.5C13.5 17.4 15.8 16.9 18.4 16.9H32.6C31.2 25.4 23.4 31.4 14.2 29.3L5.4 37.8Z";
const OVERLAP_PATH =
  "M8.78 20.3C9.56 19.61 10.43 19 11.4 18.5C13.5 17.4 15.8 16.9 18.4 16.9H25.39C24.85 18.23 24.1 19.4 23.2 20.3L14.2 29.3C13.3 29 12.5 28.5 11.7 27.9C9.48 26 8.52 23.17 8.78 20.3Z";
const SPARK_PATH = "M33.2 4.7L36.4 8.8L33.2 12.9L30 8.8Z";

/** The Futures symbol shared by the public site and the operations console. */
export function BrandSymbol({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path d={UPPER_LEAF_PATH} fill="#0CB3D3" />
      <path d={LOWER_LEAF_PATH} fill="#0066FF" />
      <path d={OVERLAP_PATH} fill="#024BCC" />
      <path d={SPARK_PATH} fill="#0CB3D3" />
    </svg>
  );
}
