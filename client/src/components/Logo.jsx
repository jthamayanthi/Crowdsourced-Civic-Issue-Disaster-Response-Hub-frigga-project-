export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 3C14.6 3 7 10.4 7 19.6 7 31 24 45 24 45s17-14 17-25.4C41 10.4 33.4 3 24 3Z" fill="#fff" />
      <circle cx="24" cy="19" r="9" fill="#1677ff" />
      <circle cx="24" cy="19" r="3.6" fill="#fff" />
    </svg>
  );
}
