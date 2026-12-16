import { BookOpen } from 'lucide-react'

type Props = {
  topic: { definition: string; example: string }
  heading?: string
}

export function Definition({ topic, heading = 'Definition' }: Props) {
  return (
    <section className="definition" aria-label={heading}>
      <h3>
        <BookOpen size={17} aria-hidden />
        {heading}
      </h3>
      <p>{topic.definition}</p>
      <p className="definition-example">
        <strong>Example</strong> {topic.example}
      </p>
    </section>
  )
}
