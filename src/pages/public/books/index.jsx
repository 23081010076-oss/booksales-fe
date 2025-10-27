import { useEffect, useState } from "react";
import { getBooks } from "../../../_services/books";
import { Link } from "react-router-dom";

export default function Books() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const booksData = await getBooks();
        setBooks(booksData.data || []);
      } catch (err) {
        setError("Gagal memuat data buku. Silakan coba lagi nanti.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <>
      <section className="bg-gray-50 py-8 antialiased dark:bg-gray-900 md:py-12">
        <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-8 dark:text-white">
            Buku Terlaris
          </h2>

          {loading && (
            <p className="text-center dark:text-white">Memuat buku...</p>
          )}
          {error && <p className="text-center text-red-500">{error}</p>}

          {!loading && !error && (
            <div className="mb-4 grid gap-4 sm:grid-cols-2 md:mb-8 lg:grid-cols-3 xl:grid-cols-4">
              {books.length > 0 ? (
                books.map((book) => (
                  <div
                    key={book.id}
                    className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 flex flex-col"
                  >
                    <div className="h-64 w-full mb-4">
                      <Link to={`/books/${book.id}`}>
                        <img
                          className="mx-auto h-full object-contain"
                          src={
                            book.cover_url ||
                            (book.cover_photo
                              ? `http://127.0.0.1:8000/storage/${book.cover_photo}`
                              : "https://via.placeholder.com/400x600?text=No+Image")
                          }
                          alt={book.title}
                        />
                      </Link>
                    </div>
                    <div className="pt-6 flex flex-col flex-grow">
                      <Link
                        to={`/books/${book.id}`}
                        className="text-lg font-semibold leading-tight text-gray-900 hover:underline dark:text-white"
                      >
                        {book.title}
                      </Link>
                      <p className="text-sm text-gray-600 mt-1 dark:text-gray-400">
                        by {book.author?.name || "Unknown Author"}
                      </p>
                      {book.genres && book.genres.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {book.genres.slice(0, 2).map((genre) => (
                            <span
                              key={genre.id}
                              className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded dark:bg-gray-700 dark:text-gray-300"
                            >
                              {genre.name}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-auto pt-4 flex items-center justify-between gap-4">
                        <p className="text-2xl font-extrabold leading-tight text-gray-900 dark:text-white">
                          Rp {new Intl.NumberFormat("id-ID").format(book.price)}
                        </p>
                        <Link
                          to={`/books/${book.id}`}
                          className="inline-flex items-center rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-800 focus:outline-none focus:ring-4 focus:ring-indigo-300 dark:bg-indigo-600 dark:hover:bg-indigo-700 dark:focus:ring-indigo-800"
                        >
                          Show
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center col-span-full dark:text-white">
                  Tidak ada buku yang tersedia saat ini.
                </p>
              )}
            </div>
          )}

          {!loading && books.length > 0 && (
            <div className="w-full text-center">
              <button
                type="button"
                className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-900 hover:bg-gray-100 hover:text-indigo-700 focus:z-10 focus:outline-none focus:ring-4 focus:ring-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white dark:focus:ring-gray-700"
              >
                Show more
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
