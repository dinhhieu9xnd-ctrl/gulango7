// Hoạ tiết hoa tulip nhỏ kiểu dân gian Hungary, dùng làm đường phân cách
export function Ornament({ className = '', light = false }: { className?: string; light?: boolean }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-10 bg-gold/70" />
      <svg width="20" height="20" viewBox="0 0 24 24" className={light ? 'text-gold' : 'text-paprika'} fill="currentColor">
        <path d="M12 3c-1.6 2.1-1.6 4.4 0 6.6 1.6-2.2 1.6-4.5 0-6.6Zm-5 3.2c-.4 2.7.8 4.8 3.4 6-.3-2.6-1.4-4.6-3.4-6Zm10 0c-2 1.4-3.1 3.4-3.4 6 2.6-1.2 3.8-3.3 3.4-6ZM11.2 12h1.6v9h-1.6z" />
      </svg>
      <span className="h-px w-10 bg-gold/70" />
    </div>
  );
}

// eyebrow giữ trong props cho tương thích, không hiển thị
export function SectionHeading({ title, light = false }: { eyebrow?: string; title: string; light?: boolean }) {
  return (
    <div className="text-center mb-10 sm:mb-12">
      <h2 className={`text-4xl sm:text-5xl font-extrabold ${light ? 'text-cream' : 'text-forest'}`}>{title}</h2>
      <Ornament className="mt-4" light={light} />
    </div>
  );
}
