import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBookById, getBooks } from "../../../_services/books";
import { createTransaction } from "../../../_services/transactions";
import { useAuth } from "../../../contexts/AuthContext";

export default function ShowBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setLoading(true);
        const response = await getBookById(id);
        console.log("Full API response:", response);

        // API mengembalikan { status, message, data }
        const bookData = response.data;
        console.log("Book data:", bookData);

        // Validasi apakah data lengkap
        if (!bookData || !bookData.title) {
          console.warn(
            "Data dari show endpoint tidak lengkap, coba ambil dari list"
          );

          // Fallback: ambil dari list books
          const booksResponse = await getBooks();
          const allBooks = booksResponse.data || booksResponse;
          const foundBook = allBooks.find((b) => b.id === parseInt(id));

          if (foundBook) {
            console.log("Book found from list:", foundBook);
            setBook(foundBook);
          } else {
            setError("Buku tidak ditemukan.");
            setBook(null);
          }
        } else {
          setBook(bookData);
        }
      } catch (err) {
        console.error("Error fetching book:", err);
        console.error("Error response:", err.response?.data);
        setError(
          err.response?.data?.message ||
            "Gagal memuat detail buku. Mungkin buku tidak ditemukan."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const handleQuantityChange = (type) => {
    if (type === "increase" && quantity < book.stock) {
      setQuantity(quantity + 1);
    } else if (type === "decrease" && quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handlePurchase = async () => {
    // Cek apakah user sudah login
    if (!user) {
      alert("Anda harus login terlebih dahulu untuk membeli buku!");
      navigate("/login");
      return;
    }

    if (quantity > book.stock) {
      alert("Jumlah melebihi stok yang tersedia!");
      return;
    }

    if (window.confirm(`Beli ${quantity} buku "${book.title}"?`)) {
      try {
        setPurchasing(true);

        // Buat data transaksi
        const transactionData = {
          book_id: book.id,
          quantity: quantity,
          total_price: book.price * quantity, // existing naming
          amount: book.price * quantity, // backend might require 'amount'
        };

        console.log("Creating transaction:", transactionData);

        // Kirim ke backend untuk create transaksi
        const response = await createTransaction(transactionData);
        console.log("Transaction created:", response);

        // Update stock buku setelah transaksi berhasil
        const newStock = book.stock - quantity;
        setBook({ ...book, stock: newStock });

        // Reset quantity
        setQuantity(1);

        alert(
          `Berhasil membeli ${quantity} buku!\nTotal: Rp ${(
            book.price * quantity
          ).toLocaleString("id-ID")}\nStok tersisa: ${newStock}`
        );
      } catch (err) {
        console.error("Error purchasing book:", err);
        const errorMessage =
          err.response?.data?.message ||
          err.message ||
          "Gagal melakukan pembelian. Silakan coba lagi.";
        alert(errorMessage);
      } finally {
        setPurchasing(false);
      }
    }
  };

  if (loading) {
    return (
      <section className="py-8 bg-white md:py-16 dark:bg-gray-900 antialiased">
        <div className="max-w-screen-xl px-4 mx-auto 2xl:px-0">
          <p className="text-center text-gray-500 dark:text-gray-400">
            Loading book details...
          </p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8 bg-white md:py-16 dark:bg-gray-900 antialiased">
        <div className="max-w-screen-xl px-4 mx-auto 2xl:px-0">
          <p className="text-center text-red-500">{error}</p>
        </div>
      </section>
    );
  }

  if (!book) {
    return (
      <section className="py-8 bg-white md:py-16 dark:bg-gray-900 antialiased">
        <div className="max-w-screen-xl px-4 mx-auto 2xl:px-0">
          <p className="text-center text-gray-500 dark:text-gray-400">
            Buku tidak ditemukan.
          </p>
        </div>
      </section>
    );
  }

  console.log("Rendering book:", book);

  return (
    <>
      <section className="py-8 bg-white md:py-16 dark:bg-gray-900 antialiased">
        <div className="max-w-screen-xl px-4 mx-auto 2xl:px-0">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 xl:gap-16">
            <div className="shrink-0 max-w-md lg:max-w-lg mx-auto">
              <img
                className="w-full object-contain h-auto max-h-[500px]"
                src={
                  book.cover_photo && book.cover_photo.startsWith("http")
                    ? book.cover_photo
                    : book.cover_photo
                    ? `http://127.0.0.1:8000/storage/${book.cover_photo}`
                    : "https://placehold.co/400x600?text=No+Image"
                }
                alt={book.title || "Book cover"}
                onError={(e) => {
                  e.target.src = "https://placehold.co/400x600?text=No+Image";
                }}
              />
            </div>

            <div className="mt-6 sm:mt-8 lg:mt-0">
              <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">
                {book.title}
              </h1>
              <p className="text-md text-gray-600 mt-2 dark:text-gray-400">
                by {book.author?.name || "Unknown Author"}
              </p>
              <div className="mt-4 sm:items-center sm:gap-4 sm:flex">
                <p className="text-2xl font-extrabold text-gray-900 sm:text-3xl dark:text-white">
                  Rp{" "}
                  {book.price
                    ? new Intl.NumberFormat("id-ID").format(book.price)
                    : "0"}
                </p>
              </div>

              {book.stock !== undefined && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Stok:{" "}
                    <span
                      className={`font-semibold ${
                        book.stock === 0
                          ? "text-red-500"
                          : book.stock < 10
                          ? "text-orange-500"
                          : "text-green-600"
                      }`}
                    >
                      {book.stock}
                    </span>
                  </p>
                </div>
              )}

              {/* Quantity Counter */}
              {book.stock > 0 && (
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Jumlah
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange("decrease")}
                      disabled={quantity <= 1}
                      className="inline-flex items-center justify-center h-10 w-10 border border-gray-300 rounded-lg bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700"
                    >
                      <svg
                        className="w-3 h-3 text-gray-900 dark:text-white"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 18 2"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M1 1h16"
                        />
                      </svg>
                    </button>
                    <input
                      type="text"
                      value={quantity}
                      readOnly
                      className="w-16 text-center border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block px-2.5 py-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleQuantityChange("increase")}
                      disabled={quantity >= book.stock}
                      className="inline-flex items-center justify-center h-10 w-10 border border-gray-300 rounded-lg bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700"
                    >
                      <svg
                        className="w-3 h-3 text-gray-900 dark:text-white"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 18 18"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 1v16M1 9h16"
                        />
                      </svg>
                    </button>
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                      Total: Rp{" "}
                      {new Intl.NumberFormat("id-ID").format(
                        book.price * quantity
                      )}
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-6 sm:gap-4 sm:items-center sm:flex sm:mt-8">
                <button
                  type="button"
                  onClick={handlePurchase}
                  disabled={book.stock === 0 || purchasing}
                  title={
                    !user
                      ? "Login untuk membeli"
                      : book.stock === 0
                      ? "Stok habis"
                      : "Beli buku ini"
                  }
                  className="text-white mt-4 sm:mt-0 bg-indigo-700 hover:bg-indigo-800 focus:ring-4 focus:ring-indigo-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-indigo-600 dark:hover:bg-indigo-700 focus:outline-none dark:focus:ring-indigo-800 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {purchasing ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-5 h-5 -ms-2 me-2"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M4 4h1.5L8 16m0 0h8m-8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm.75-3H7.5M11 7H6.312M17 4v6m-3-3h6"
                        />
                      </svg>
                      {book.stock === 0 ? "Stok Habis" : "Beli"}
                    </>
                  )}
                </button>
              </div>

              <hr className="my-6 md:my-8 border-gray-200 dark:border-gray-800" />

              <p className="mb-6 text-gray-500 dark:text-gray-400">
                {book.description || "Tidak ada deskripsi tersedia."}
              </p>
              {book.genres && book.genres.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Genre:
                  </p>
                  {book.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded dark:bg-indigo-900 dark:text-indigo-300"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
