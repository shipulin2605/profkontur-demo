const SIZE_CLASSES = {
  sm: 'h-12 w-12 text-sm',
  md: 'h-16 w-16 text-lg',
  lg: 'h-24 w-24 text-2xl',
  xl: 'h-32 w-32 text-3xl',
};

function initialsFromName(name) {
  return String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function Avatar({ name, src, size = 'md', className = '' }) {
  const classes = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const initials = initialsFromName(name);

  if (src) {
    return (
      <div className={`avatar-shell ${classes} ${className}`}>
        <img src={src} alt={name} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div className={`avatar-shell avatar-fallback ${classes} ${className}`}>
      {initials || 'ПК'}
    </div>
  );
}
