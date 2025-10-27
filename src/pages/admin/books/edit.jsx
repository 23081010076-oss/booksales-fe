import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getBookById, updateBook } from "../../../_services/books";
import { getGenres } from "../../../_services/genres";
import { getAuthors } from "../../../_services/authors";

export default function BookEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [genres, setGenres] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    author_id: "",
    price: "",
    stock: "",
    genre_ids: [],
    cover_photo: null,
    description: "",
  });
  const [currentCover, setCurrentCover] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookData, genresData, authorsData] = await Promise.all([
          getBookById(id),
          getGenres(),
          getAuthors(),
        ]);

        const bookDetails = bookData.data || bookData;
        const { cover_url, genres: bookGenres, ...rest } = bookDetails;

        setFormData({
          title: rest.title || "",
          author_id: rest.author_id || "",
          price: rest.price || "",
          stock: rest.stock || "",
          description: rest.description || "",
          genre_ids: bookGenres ? bookGenres.map((g) => g.id.toString()) : [],
          cover_photo: null,
        });

        if (cover_url) {
          setCurrentCover(cover_url);
        }

        setGenres(genresData.data || genresData || []);
        setAuthors(authorsData.data || authorsData || []);
      } catch (error) {
        console.error("Gagal memuat data untuk form:", error);
        setError("Gagal memuat data buku. Silakan muat ulang halaman.");
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    if (name === "cover_photo") {
      const file = files[0];
      setFormData((prev) => ({ ...prev, [name]: file }));
      if (file) {
        setPreview(URL.createObjectURL(file));
      } else {
        setPreview(null);
      }
    } else if (type === "checkbox" && name === "genre_ids") {
      // 'value' dari checkbox adalah string, jadi kita tidak perlu konversi
      // tapi kita pastikan perbandingannya konsisten
      setFormData((prev) => ({
        ...prev,
        genre_ids: checked
          ? [...prev.genre_ids, value]
          : prev.genre_ids.filter((id) => id !== value),
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const dataToSubmit = new FormData();

    for (const key in formData) {
      if (key === "genre_ids" || (key === "cover_photo" && !formData[key]))
        continue;
      if (formData[key] !== null && formData[key] !== "") {
        dataToSubmit.append(key, formData[key]);
      }
    }

    formData.genre_ids.forEach((id) => dataToSubmit.append("genre_ids[]", id));
    dataToSubmit.append("_method", "PUT"); // Method spoofing untuk Laravel

    try {
      await updateBook(id, dataToSubmit);
      navigate("/admin/books");
    } catch (error) {
      console.error("Gagal mengupdate buku:", error.response?.data || error);
      let errorMessage = "Gagal mengupdate buku. Silakan coba lagi.";
      if (error.response && error.response.data) {
        if (error.response.data.errors) {
          // Menangani error validasi dari Laravel
          errorMessage = Object.values(error.response.data.errors)
            .flat()
            .join(" ");
        } else if (error.response.data.message) {
          // Menangani pesan error umum dari backend
          errorMessage = error.response.data.message;
        }
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <section className="bg-white dark:bg-gray-900">
        <div className="max-w-2xl px-4 py-8 mx-auto lg:py-16">
          <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
            Edit Book
          </h2>
          {error && (
            <div
              className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400"
              role="alert"
            >
              <span className="font-medium">Error!</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 mb-4 sm:grid-cols-2 sm:gap-6 sm:mb-5">
              <div className="sm:col-span-2">
                <label
                  htmlFor="title"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Title
                </label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                  placeholder="Type book title"
                  value={formData.title}
                  onChange={handleChange}
                />
              </div>
              <div className="w-full">
                <label
                  htmlFor="author_id"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Author
                </label>
                <select
                  id="author_id"
                  name="author_id"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                  value={formData.author_id}
                  onChange={handleChange}
                >
                  <option value="" disabled>
                    Select author
                  </option>
                  {authors.map((author) => (
                    <option key={author.id} value={author.id}>
                      {author.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="genre_ids"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Genre
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {genres.map((genre) => (
                    <div key={genre.id} className="flex items-center">
                      <input
                        id={`genre-${genre.id}`}
                        type="checkbox"
                        name="genre_ids"
                        value={genre.id}
                        checked={formData.genre_ids.includes(
                          genre.id.toString()
                        )}
                        onChange={handleChange}
                        className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 dark:focus:ring-indigo-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                      />
                      <label
                        htmlFor={`genre-${genre.id}`}
                        className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300"
                      >
                        {genre.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="w-full">
                <label
                  htmlFor="price"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Price
                </label>
                <input
                  type="number"
                  name="price"
                  id="price"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                  placeholder="299"
                  value={formData.price}
                  onChange={handleChange}
                />
              </div>
              <div className="w-full">
                <label
                  htmlFor="stock"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Stock
                </label>
                <input
                  type="number"
                  name="stock"
                  id="stock"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                  placeholder="150"
                  value={formData.stock}
                  onChange={handleChange}
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="cover_photo"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Cover Image
                </label>
                {preview ? (
                  <img
                    src={preview}
                    alt="New cover preview"
                    className="w-32 h-auto mb-2 rounded-lg"
                  />
                ) : (
                  currentCover && (
                    <img
                      src={currentCover}
                      alt="Current cover"
                      className="w-32 h-auto mb-2 rounded-lg"
                    />
                  )
                )}
                <input
                  type="file"
                  name="cover_photo"
                  id="cover_photo"
                  className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
                  onChange={handleChange}
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-300">
                  Kosongkan jika tidak ingin mengubah gambar.
                </p>
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="description"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="8"
                  className="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                  placeholder="Write a book description here..."
                  value={formData.description}
                  onChange={handleChange}
                ></textarea>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                type="submit"
                className="text-white bg-indigo-700 hover:bg-indigo-800 focus:ring-4 focus:outline-none focus:ring-indigo-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-indigo-600 dark:hover:bg-indigo-700 dark:focus:ring-indigo-800"
                disabled={isLoading}
              >
                {isLoading ? "Updating..." : "Update Book"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
