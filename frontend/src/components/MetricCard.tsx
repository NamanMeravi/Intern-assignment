interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  variant?: "normal" | "warning" | "danger";
}

export default function MetricCard({
  title,
  value,
  subtitle,
  variant = "normal",
}: MetricCardProps) {
  const variantStyles = {
    normal: "border-gray-200",
    warning: "border-yellow-400 bg-yellow-50",
    danger: "border-red-500 bg-red-50",
  };

  return (
    <div
      className={`rounded-lg border p-4 shadow-sm ${variantStyles[variant]}`}
    >
      <p className="text-sm text-gray-500">{title}</p>

      <p className="mt-2 text-2xl font-bold text-gray-900">
        {value}
      </p>

      {subtitle && (
        <p className="mt-1 text-xs text-gray-400">
          {subtitle}
        </p>
      )}
    </div>
  );
}
