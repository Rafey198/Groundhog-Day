import { Badge } from "@groundhog/ui";

export function PageHeader({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
      <div className="max-w-3xl space-y-4">
        <Badge variant="default">{eyebrow}</Badge>
        <div className="space-y-3">
          <h1 className="text-balance text-4xl font-semibold text-stone-50 sm:text-5xl">{title}</h1>
          <p className="max-w-2xl text-base leading-7 text-stone-300">{description}</p>
        </div>
      </div>
      {action}
    </section>
  );
}
