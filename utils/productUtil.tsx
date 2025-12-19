export const renderProductDescription = (
  label: string,
  value: any,
  options: { class?: string; isPrimary?: boolean } = {}
) => {
  const valueClass = options.isPrimary ? 'product-primary text-13px' : 'product-value'
  const wrapperClass = options.class
    ? `product-description ${options.class}`
    : 'product-description'

  return (
    <div class={wrapperClass}>
      {label}：<span class={valueClass}>{value || '--'}</span>
    </div>
  )
}
