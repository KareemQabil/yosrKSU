const colors = ['#0a7cb3', '#16a3dd', '#8fd3f4', '#0a4a6e', '#00bf4f']

/** قصاصات ملوّنة تنطلق من العنصر المضغوط. لا تعمل مع «تقليل الحركة» */
export function celebrate(from: Element, count = 26) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const box = from.getBoundingClientRect()
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = `position:fixed;z-index:80;pointer-events:none;left:${box.left + box.width / 2}px;top:${box.top + box.height / 2}px`
  document.body.append(layer)
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i')
    const size = 6 + Math.random() * 6
    bit.style.cssText = `position:absolute;width:${size}px;height:${i % 3 ? size : size / 2}px;border-radius:${i % 2 ? '50%' : '2px'};background:${colors[i % colors.length]}`
    layer.append(bit)
    const angle = Math.random() * Math.PI * 2
    const reach = 50 + Math.random() * 90
    const x = Math.cos(angle) * reach
    const y = Math.sin(angle) * reach - 50
    bit.animate(
      [
        { transform: 'translate(0,0) scale(0.4)', opacity: 1 },
        { transform: `translate(${x}px,${y}px) rotate(${angle * 200}deg) scale(1)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
        { transform: `translate(${x * 1.2}px,${y + 130}px) rotate(${angle * 400}deg) scale(0.8)`, opacity: 0 },
      ],
      { duration: 850 + Math.random() * 350, easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'forwards' },
    )
  }
  setTimeout(() => layer.remove(), 1300)
}
