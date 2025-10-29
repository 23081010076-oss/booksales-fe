# Contoh Implementasi Role-Based Authorization

## 📝 Contoh 1: Membuat Halaman Profile (Semua User yang Login)

```jsx
// src/pages/profile/index.jsx
import { useAuth } from "../../contexts/AuthContext";
import { Navigate } from "react-router-dom";

export default function Profile() {
  const { user, isAuthenticated } = useAuth();

  // Redirect jika belum login
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Profile Saya</h1>
      <div className="bg-white shadow rounded-lg p-6">
        <p>
          <strong>Nama:</strong> {user.name}
        </p>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        <p>
          <strong>Role:</strong> {user.role}
        </p>
      </div>
    </div>
  );
}

// Tambahkan di App.jsx:
<Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>;
```

## 📝 Contoh 2: Conditional Rendering Berdasarkan Role

```jsx
// src/pages/public/books/show.jsx
import { useAuth } from "../../../contexts/AuthContext";

export default function ShowBook() {
  const { user, isAdmin, isAuthenticated } = useAuth();

  return (
    <div>
      <h1>Detail Buku</h1>

      {/* Tombol beli - hanya untuk user yang login */}
      {isAuthenticated() && <button>Beli Sekarang</button>}

      {/* Tombol edit - hanya untuk admin */}
      {isAdmin() && (
        <div className="admin-actions">
          <button>Edit Buku</button>
          <button>Hapus Buku</button>
        </div>
      )}

      {/* Pesan untuk guest */}
      {!isAuthenticated() && (
        <p className="text-gray-600">Login untuk membeli buku ini</p>
      )}
    </div>
  );
}
```

## 📝 Contoh 3: Protected Action dengan Konfirmasi Role

```jsx
// src/components/BookCard.jsx
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

export default function BookCard({ book }) {
  const { isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleEdit = () => {
    if (isAdmin()) {
      navigate(`/admin/books/${book.id}/edit`);
    } else {
      alert("Akses ditolak: Hanya admin yang dapat mengedit");
    }
  };

  const handleBuy = () => {
    if (isAuthenticated()) {
      // Proses pembelian
      console.log("Membeli buku:", book.title);
    } else {
      navigate("/login", {
        state: { from: `/books/${book.id}` },
      });
    }
  };

  return (
    <div className="book-card">
      <img src={book.cover} alt={book.title} />
      <h3>{book.title}</h3>
      <p>Rp {book.price}</p>

      <div className="actions">
        <button onClick={handleBuy}>Beli</button>

        {isAdmin() && <button onClick={handleEdit}>Edit</button>}
      </div>
    </div>
  );
}
```

## 📝 Contoh 4: Navbar dengan Role-Based Menu

```jsx
// src/components/navbar.jsx (simplified)
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

export default function Navbar() {
  const { user, isAdmin, isAuthenticated, logout } = useAuth();

  return (
    <nav>
      {/* Menu untuk semua */}
      <Link to="/">Home</Link>
      <Link to="/books">Katalog Buku</Link>

      {/* Menu untuk yang sudah login */}
      {isAuthenticated() && (
        <>
          <Link to="/my-orders">Pesanan Saya</Link>
          <Link to="/profile">Profile</Link>
        </>
      )}

      {/* Menu khusus admin */}
      {isAdmin() && (
        <>
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/books">Kelola Buku</Link>
          <Link to="/admin/users">Kelola User</Link>
        </>
      )}

      {/* Auth buttons */}
      {isAuthenticated() ? (
        <div>
          <span>Hi, {user.name}</span>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}
```

## 📝 Contoh 5: Redirect Berdasarkan Role Setelah Login

```jsx
// src/pages/auth/login.jsx
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const result = await login({ email, password });

      // Ambil halaman tujuan sebelumnya (jika ada)
      const from = location.state?.from?.pathname;

      // Redirect berdasarkan role
      if (result.user.role === "admin") {
        // Admin: ke halaman admin atau halaman tujuan admin
        navigate(from?.startsWith("/admin") ? from : "/admin");
      } else {
        // User: ke halaman sebelumnya atau home
        navigate(from || "/");
      }
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return <form onSubmit={handleLogin}>{/* Form fields */}</form>;
}
```

## 📝 Contoh 6: Custom Hook untuk Role-Based Features

```jsx
// src/hooks/useRoleAccess.js
import { useAuth } from "../contexts/AuthContext";

export const useRoleAccess = () => {
  const { user, isAdmin, isUser, hasRole } = useAuth();

  const canEditBook = () => {
    return isAdmin();
  };

  const canDeleteBook = () => {
    return isAdmin();
  };

  const canBuyBook = () => {
    return isUser() || isAdmin();
  };

  const canViewAnalytics = () => {
    return hasRole("admin") || hasRole("manager");
  };

  return {
    canEditBook,
    canDeleteBook,
    canBuyBook,
    canViewAnalytics,
  };
};

// Penggunaan:
import { useRoleAccess } from "../hooks/useRoleAccess";

function BookActions({ book }) {
  const { canEditBook, canDeleteBook } = useRoleAccess();

  return (
    <div>
      {canEditBook() && <button>Edit</button>}
      {canDeleteBook() && <button>Delete</button>}
    </div>
  );
}
```

## 📝 Contoh 7: Multi-Level Protected Route

```jsx
// src/App.jsx
<Routes>
  {/* Level 1: Public - Semua orang */}
  <Route path="/" element={<Home />} />
  <Route path="/books" element={<Books />} />

  {/* Level 2: Authenticated - Semua user yang login */}
  <Route
    path="/my-account"
    element={
      <ProtectedRoute>
        <MyAccount />
      </ProtectedRoute>
    }
  />

  {/* Level 3: User Only - Hanya customer */}
  <Route
    path="/my-orders"
    element={
      <ProtectedRoute allowedRoles={["user", "customer"]}>
        <MyOrders />
      </ProtectedRoute>
    }
  />

  {/* Level 4: Admin Only - Hanya admin */}
  <Route
    path="/admin/*"
    element={
      <ProtectedRoute allowedRoles={["admin"]}>
        <AdminLayout />
      </ProtectedRoute>
    }
  />

  {/* Level 5: Super Admin - Role khusus */}
  <Route
    path="/super-admin"
    element={
      <ProtectedRoute allowedRoles={["superadmin"]}>
        <SuperAdminPanel />
      </ProtectedRoute>
    }
  />
</Routes>
```

## 📝 Contoh 8: Error Boundary untuk Unauthorized Access

```jsx
// src/components/UnauthorizedPage.jsx
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function UnauthorizedPage() {
  const { user, isAdmin } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8 text-center">
        <div className="text-red-500 text-6xl mb-4">🚫</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Akses Ditolak</h1>
        <p className="text-gray-600 mb-6">
          Anda tidak memiliki izin untuk mengakses halaman ini.
        </p>

        <div className="space-y-2">
          {isAdmin() ? (
            <Link
              to="/admin"
              className="block w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
            >
              Kembali ke Dashboard Admin
            </Link>
          ) : (
            <Link
              to="/"
              className="block w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700"
            >
              Kembali ke Beranda
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
```

## 🎯 Testing Scenarios

### Test Case 1: Guest User

```
✅ Dapat akses: /, /books, /books/:id, /login, /register
❌ Tidak dapat akses: /admin/*, /my-orders, /profile
📍 Redirect: Halaman admin → /login
```

### Test Case 2: Regular User

```
✅ Dapat akses: Semua public pages + /profile, /my-orders
❌ Tidak dapat akses: /admin/*
📍 Redirect: Halaman admin → /
```

### Test Case 3: Admin User

```
✅ Dapat akses: Semua halaman termasuk /admin/*
❌ Tidak ada pembatasan
📍 Default landing: /admin (setelah login)
```

## 💡 Tips & Tricks

1. **Gunakan enum untuk role**

```jsx
const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  GUEST: 'guest'
};

<ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
```

2. **Centralize permission logic**

```jsx
// src/utils/permissions.js
export const PERMISSIONS = {
  EDIT_BOOK: ["admin"],
  DELETE_BOOK: ["admin"],
  BUY_BOOK: ["user", "admin"],
  VIEW_ANALYTICS: ["admin", "manager"],
};

export const hasPermission = (userRole, permission) => {
  return PERMISSIONS[permission]?.includes(userRole);
};
```

3. **Loading state untuk better UX**

```jsx
const { loading } = useAuth();

if (loading) {
  return <LoadingSpinner />;
}
```

Selamat! Sistem otorisasi berbasis role sudah siap digunakan! 🎉
