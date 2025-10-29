import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Home from "./pages/public";
import PublicLayout from "./layouts/public";
import Books from "./pages/public/books";
import ShowBook from "./pages/public/books/show";
import Register from "./pages/auth/register";
import AdminLayout from "./layouts/admin";
import Dashboard from "./pages/admin/index";
import AdminBooks from "./pages/admin/books";
import BookCreate from "./pages/admin/books/create";
import BookEdit from "./pages/admin/books/edit";
import AdminGenres from "./pages/admin/genres";
import GenreCreate from "./pages/admin/genres/create";
import GenreEdit from "./pages/admin/genres/edit";
import AdminAuthors from "./pages/admin/authors";
import AuthorCreate from "./pages/admin/authors/create";
import AuthorEdit from "./pages/admin/authors/edit";
import AdminTransactions from "./pages/admin/transactions";
import AdminUsers from "./pages/admin/users";
import UserCreate from "./pages/admin/users/create";
import Login from "./pages/auth/login";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes - Accessible by everyone */}
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="books" element={<Books />} />
            <Route path="books/:id" element={<ShowBook />} />
          </Route>

          {/* Auth Routes - Hanya untuk yang belum login */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes - Hanya untuk role: admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin", "administrator"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />

            {/* Books Management */}
            <Route path="books">
              <Route index element={<AdminBooks />} />
              <Route path="create" element={<BookCreate />} />
              <Route path=":id/edit" element={<BookEdit />} />
            </Route>

            {/* Genres Management */}
            <Route path="genres">
              <Route index element={<AdminGenres />} />
              <Route path="create" element={<GenreCreate />} />
              <Route path=":id/edit" element={<GenreEdit />} />
            </Route>

            {/* Authors Management */}
            <Route path="authors">
              <Route index element={<AdminAuthors />} />
              <Route path="create" element={<AuthorCreate />} />
              <Route path=":id/edit" element={<AuthorEdit />} />
            </Route>

            {/* Transactions Management */}
            <Route path="transactions">
              <Route index element={<AdminTransactions />} />
            </Route>

            {/* Users Management */}
            <Route path="users">
              <Route index element={<AdminUsers />} />
              <Route path="create" element={<UserCreate />} />
            </Route>
          </Route>

          {/* Fallback for any other route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
