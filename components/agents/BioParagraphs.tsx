interface BioParagraphsProps {
  bio: string;
  className?: string;
  paragraphClassName?: string;
}

export function BioParagraphs({
  bio,
  className,
  paragraphClassName,
}: BioParagraphsProps) {
  const paragraphs = bio
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className={className}>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className={paragraphClassName}>
          {paragraph}
        </p>
      ))}
    </div>
  );
}
