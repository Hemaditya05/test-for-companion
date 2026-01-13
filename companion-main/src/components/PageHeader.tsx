interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

export default function PageHeader({ title, subtitle, icon }: PageHeaderProps) {
  return (
    <div className="mb-8 rounded-soft border border-beige/50 bg-white/85 px-6 py-6 shadow-subtle">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:space-x-4">
        {icon && (
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-pastelBlue/40 text-bluegrey">
            {icon}
          </div>
        )}
        <div>
          <h1 className="text-[2.2rem] font-serif leading-snug md:text-[2.6rem]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-base text-textdark/70">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}

