import type { NowBook } from '@/lib/types'

interface ReadingListProps {
  books: NowBook[]
}

export function ReadingList({ books }: ReadingListProps) {
  return (
    <>
      {books.map((book, i) => (
        <p className="now-line" key={i}>
          <span className="book-title">{book.title}</span>
          <span className="book-author"> — {book.author}</span>
        </p>
      ))}
    </>
  )
}
