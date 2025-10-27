import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAuthorById, updateAuthor } from "../../../_services/authors";

export default function AuthorEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const authorData = await getAuthorById(id);
        const authorDetails = authorData.data || authorData;
        setName(authorDetails.name || "");
      } catch (error) {
        console.error("Gagal memuat data author:", error);
        setError("Gagal memuat data author. Silakan coba lagi.");
      }
      setIsLoading(false);
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSubmit = new FormData();
    setError(null);
    setIsLoading(true);
    dataToSubmit.append("name", name);
    dataToSubmit.append("_method", "PUT"); // Method spoofing

    try {
      await updateAuthor(id, dataToSubmit);
      navigate("/admin/authors");
    } catch (error) {
      console.error("Gagal mengupdate author:", error);
      setError(error.message || "Gagal mengupdate author.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setName(e.target.value);
  };

  return (
    <>
      <section className="bg-white dark:bg-gray-900">
        <div className="max-w-2xl px-4 py-8 mx-auto lg:py-16">
          <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
            Edit Author
          </h2>
          {isLoading && <p>Loading...</p>}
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
                  htmlFor="name"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Author Name
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-600 focus:border-indigo-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                  placeholder="Type author name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                type="submit"
                className="text-white bg-indigo-700 hover:bg-indigo-800 focus:ring-4 focus:outline-none focus:ring-indigo-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-indigo-600 dark:hover:bg-indigo-700 dark:focus:ring-indigo-800"
                disabled={isLoading}
              >
                {isLoading ? "Updating..." : "Update Author"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
