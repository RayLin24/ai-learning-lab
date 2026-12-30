export function LessonStepper({
  items,
}: {
  items: { id: string; label: string }[]
}) {
  return (
    <nav className="teach-stepper" aria-label="课内小节导航">
      {items.map((item) => (
        <a key={item.id} href={`#${item.id}`}>
          {item.label}
        </a>
      ))}
    </nav>
  )
}
