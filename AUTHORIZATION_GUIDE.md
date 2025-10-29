# Panduan Sistem Otorisasi & Protected Routes

## 📋 Deskripsi

Sistem otorisasi berbasis role (Role-Based Access Control) yang membatasi akses antara pengguna biasa (user) dan administrator (admin) dalam aplikasi BookSales.

## 🎯 Tujuan Pembelajaran

- ✅ Memahami konsep protected route dalam React JS
- ✅ Mengatur navigasi berdasarkan peran pengguna (role-based access)
- ✅ Meningkatkan keamanan dan struktur aplikasi frontend

## 🏗️ Arsitektur Sistem

### 1. AuthContext (`src/contexts/AuthContext.jsx`)

Context API untuk mengelola state autentikasi global aplikasi.

**Fitur:**

- Menyimpan informasi user (id, name, email, role)
- Menyimpan token autentikasi
- Fungsi login, register, dan logout
- Helper functions untuk cek role: `isAdmin()`, `isUser()`, `hasRole()`
- Sinkronisasi dengan localStorage untuk persistent login

**State yang dikelola:**

```javascript
{
  user: { id, name, email, role },
  token: "Bearer token...",
  loading: boolean
}
```

**Fungsi Utama:**

- `login(credentials)` - Login user dan simpan data ke state & localStorage
- `logout()` - Hapus session dan redirect ke halaman login
- `isAuthenticated()` - Cek apakah user sudah login
- `isAdmin()` - Cek apakah user memiliki role admin/administrator
- `isUser()` - Cek apakah user memiliki role user/customer
- `hasRole(role)` - Cek apakah user memiliki role tertentu

### 2. ProtectedRoute Component (`src/components/ProtectedRoute.jsx`)

Komponen wrapper untuk melindungi route berdasarkan autentikasi dan role.

**Props:**

```javascript
<ProtectedRoute
  allowedRoles={["admin", "user"]} // Array role yang diizinkan
  requireAuth={true} // Apakah perlu login (default: true)
>
  <YourComponent />
</ProtectedRoute>
```

**Logika:**

1. Cek loading state - tampilkan loading spinner
2. Cek autentikasi - redirect ke `/login` jika belum login
3. Cek role - redirect berdasarkan role user jika tidak memiliki akses:
   - Admin mencoba akses route user → redirect ke `/admin`
   - User mencoba akses route admin → redirect ke `/`

### 3. Routing Configuration (`src/App.jsx`)

**Public Routes** - Dapat diakses semua orang:

```
/ - Home page
/books - Daftar buku
/books/:id - Detail buku
/login - Halaman login
/register - Halaman register
```

**Admin Routes** - Hanya untuk role: admin/administrator:

```
/admin - Dashboard admin
/admin/books - Manajemen buku
/admin/books/create - Tambah buku
/admin/books/:id/edit - Edit buku
/admin/genres - Manajemen genre
/admin/authors - Manajemen penulis
/admin/transactions - Manajemen transaksi
/admin/users - Manajemen pengguna
```

### 4. Navbar Component (`src/components/navbar.jsx`)

Navbar dengan tampilan berbeda berdasarkan role dan status login.

**Fitur:**

- Menampilkan nama dan role user yang sedang login
- Tombol "Dashboard" khusus untuk admin
- Menu "Dashboard Admin" di navigation hanya muncul untuk admin
- Tombol Login/Register untuk guest
- Tombol Logout untuk user yang sudah login

## 🔐 Cara Kerja Sistem

### Flow Login:

1. User memasukkan credentials di halaman login
2. AuthContext memanggil service `login()` ke backend
3. Backend mengembalikan: `{ access_token, user: { id, name, email, role } }`
4. AuthContext menyimpan token & user info ke:
   - State (untuk akses real-time)
   - localStorage (untuk persistent login)
5. Redirect berdasarkan role:
   - Admin → `/admin`
   - User → `/` atau halaman yang dituju sebelumnya

### Flow Protected Route:

```
User akses /admin/books
    ↓
ProtectedRoute cek: Apakah user login?
    ↓ No → Redirect ke /login
    ↓ Yes
ProtectedRoute cek: Apakah user punya role "admin"?
    ↓ No → Redirect ke / (home)
    ↓ Yes
Render component AdminBooks
```

### Flow Logout:

1. User klik tombol Logout
2. AuthContext menjalankan `logout()`
3. Hapus token & user dari:
   - State
   - localStorage
4. Redirect ke halaman login

## 💾 Penyimpanan Data

**localStorage:**

```javascript
{
  "token": "eyJhbGciOiJIUzI1NiIsInR...",
  "user": "{\"id\":1,\"name\":\"Admin\",\"email\":\"admin@example.com\",\"role\":\"admin\"}"
}
```

**Keuntungan localStorage:**

- Persistent login (tetap login setelah refresh)
- Cepat diakses
- Tidak perlu request ke server setiap render

**Keamanan:**

- Token disimpan di localStorage (XSS vulnerability - gunakan httpOnly cookie untuk production)
- Validasi role dilakukan di backend juga, tidak hanya di frontend
- Frontend hanya mengatur UI/UX, backend tetap validasi akses

## 🚀 Cara Penggunaan

### 1. Wrap aplikasi dengan AuthProvider

```jsx
// src/App.jsx
import { AuthProvider } from "./contexts/AuthContext";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>{/* Routes */}</BrowserRouter>
    </AuthProvider>
  );
}
```

### 2. Gunakan useAuth hook di component

```jsx
import { useAuth } from "../contexts/AuthContext";

function MyComponent() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <div>
      <p>Welcome, {user.name}</p>
      {isAdmin() && <AdminPanel />}
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### 3. Lindungi route dengan ProtectedRoute

```jsx
// Hanya admin
<Route path="/admin" element={
  <ProtectedRoute allowedRoles={["admin"]}>
    <AdminDashboard />
  </ProtectedRoute>
} />

// Admin dan User
<ProtectedRoute allowedRoles={["admin", "user"]}>
  <Profile />
</ProtectedRoute>

// Hanya perlu login (semua role)
<ProtectedRoute>
  <MyAccount />
</ProtectedRoute>
```

## 📱 Tampilan UI Berdasarkan Role

### Guest (Belum Login):

- Navbar: Login & Register button
- Menu: Home, Buku Terlaris
- Akses: Public pages saja

### User (Role: user/customer):

- Navbar: Avatar, nama user, role badge, Logout button
- Menu: Home, Buku Terlaris
- Akses: Public pages + user-specific pages
- Tidak bisa akses: /admin/\*

### Admin (Role: admin/administrator):

- Navbar: Avatar, nama admin, role badge, Dashboard button, Logout button
- Menu: Home, Buku Terlaris, **Dashboard Admin**
- Akses: Semua halaman termasuk /admin/\*

## 🔧 Konfigurasi Backend

Backend Laravel harus mengembalikan response dengan format:

**Login/Register Success:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "admin"
  }
}
```

**Catatan:** Pastikan backend juga melakukan validasi role di setiap endpoint yang membutuhkan akses khusus (middleware authorization).

## ⚡ Best Practices

1. **Jangan hanya mengandalkan frontend untuk keamanan**

   - Frontend hanya mengatur UI/UX
   - Backend harus selalu validasi akses

2. **Gunakan HTTPS di production**

   - Token di localStorage rentan XSS jika tidak ada HTTPS

3. **Implementasi token refresh**

   - Tambahkan refresh token untuk keamanan lebih baik

4. **Logout otomatis jika token expired**

   - Intercept API response 401 dan auto-logout

5. **Validasi role di setiap protected action**
   - Jangan hanya cek di routing, tapi juga di setiap action penting

## 🐛 Troubleshooting

**Problem:** User tetap bisa akses admin route dengan manipulasi localStorage

**Solution:** Backend harus tetap validasi. Frontend hanya untuk UX, bukan security layer utama.

---

**Problem:** Setelah refresh, user ter-logout

**Solution:** Pastikan AuthContext membaca localStorage di useEffect saat mount.

---

**Problem:** Infinite loop saat redirect

**Solution:** Gunakan `replace: true` pada Navigate component dan pastikan kondisi redirect tidak berulang.

## 📚 File Structure

```
src/
├── contexts/
│   └── AuthContext.jsx         # Global auth state management
├── components/
│   ├── ProtectedRoute.jsx      # Route protection component
│   └── navbar.jsx              # Role-based navbar
├── _services/
│   └── auth.js                 # Auth API calls
├── pages/
│   ├── auth/
│   │   ├── login.jsx           # Login page
│   │   └── register.jsx        # Register page
│   ├── public/                 # Public pages
│   └── admin/                  # Admin-only pages
└── App.jsx                     # Main app with routing
```

## 🎓 Kesimpulan

Sistem otorisasi ini memberikan:

- ✅ Keamanan layer pertama di frontend
- ✅ UX yang baik dengan role-based UI
- ✅ Code yang maintainable dan scalable
- ✅ Persistent login session
- ✅ Automatic redirect berdasarkan role

**Ingat:** Frontend security adalah untuk UX, backend security adalah untuk real protection!
