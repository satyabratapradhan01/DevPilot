export default function DevPilotLogo({ className = 'w-8 h-8', alt = 'DevPilot logo' }) {
  return (
    <img
      src="/devpilot-logo.svg"
      alt={alt}
      className={`object-contain select-none ${className}`}
    />
  );
}
