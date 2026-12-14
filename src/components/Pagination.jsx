export default function Pagination({ page, pageCount, onChange }) {
  return (
    <nav className="pagination" aria-label="Страницы каталога" hidden={pageCount < 2}>
      {Array.from({ length: pageCount }, (_, index) => {
        const number = index + 1
        return (
          <button
            key={number}
            type="button"
            aria-label={`Страница ${number}`}
            aria-current={number === page ? 'page' : undefined}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        )
      })}
    </nav>
  )
}
