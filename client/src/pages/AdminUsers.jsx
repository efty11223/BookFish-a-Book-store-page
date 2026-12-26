import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import { useShop } from "../context/ShopContext.jsx";

export default function AdminUsers() {
  const { user: currentUser } = useShop();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        setLoading(true);
        const data = await apiRequest("/admin/users");
        setItems(data.users);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, []);

  const changeRole = async (userId, role) => {
    try {
      setError("");
      const data = await apiRequest(`/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setItems((users) =>
        users.map((user) => (user._id === userId ? data.user : user)),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-14">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-magazine text-ink/55">
        Bookseller desk
      </p>
      <h1 className="section-title">User roles</h1>
      {error && (
        <p role="alert" className="mt-5 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading && !items.length ? (
        <p className="mt-8">Loading users…</p>
      ) : (
        <div className="mt-8 divide-y divide-line border-y border-line">
          {items.map((user) => {
            const isCurrentUser = user._id === currentUser?.id;
            return (
              <article
                key={user._id}
                className="flex flex-wrap items-center justify-between gap-5 py-5"
              >
                <div>
                  <p className="font-serif text-lg">
                    {user.name}
                    {isCurrentUser && (
                      <span className="ml-2 font-sans text-xs text-ink/50">
                        (you)
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-ink/55">{user.email}</p>
                </div>
                <select
                  aria-label={`Role for ${user.name}`}
                  value={user.role}
                  disabled={isCurrentUser}
                  onChange={(event) =>
                    changeRole(user._id, event.target.value)
                  }
                  className="rounded-lg border border-line bg-paper px-3 py-2 text-sm focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <option value="user">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </article>
            );
          })}
          {!items.length && (
            <p className="py-8 text-sm text-ink/55">No users to show.</p>
          )}
        </div>
      )}
    </main>
  );
}
