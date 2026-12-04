export default function RohisIcon({
  className = "size-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Crescent */}
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 5.29-13.97A6 6 0 0 0 12 17.93 6 6 0 0 0 7.5 7a8 8 0 0 1 4.5-1 8 8 0 0 1 0 14Z" />
      {/* Four-pointed star */}
      <path d="M17.5 8.5 16.6 11h-2.6l2.1 1.5-.8 2.5 2.2-1.6 2.2 1.6-.8-2.5 2.1-1.5h-2.6z" />
    </svg>
  );
}
