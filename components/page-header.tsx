type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function PageHeader({ eyebrow, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-5 py-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.18em] text-umber">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold text-parchment sm:text-4xl">{title}</h1>
        <p className="mt-3 text-base leading-7 text-parchment/64">{description}</p>
      </div>
      {action}
    </div>
  );
}
