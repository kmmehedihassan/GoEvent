import React, { useState } from "react";
import { MdDeleteOutline, MdSearch, MdOutlinePeopleAlt } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { deleteUser, getUsers } from "../../api/services";
import { errorMessage } from "../../api/client";
import { useAsync } from "../../hooks";
import { Avatar, EmptyState, ErrorState, PageHeader, RoleBadge, Spinner } from "../../components/Feedback";
import ConfirmDialog from "../../components/ConfirmDialog";

export default function Users() {
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(getUsers, []);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const users = (data || []).filter((u) => {
    const q = query.trim().toLowerCase();
    const match = !q || u.name.toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q);
    return match && (!role || u.role === role);
  });

  const stats = ["user", "organizer", "admin"].map((r) => ({
    role: r,
    count: (data || []).filter((u) => u.role === r).length,
  }));

  const remove = async () => {
    try {
      await deleteUser(toDelete.id);
      toast.success(`${toDelete.name} was removed.`);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader title="Users" subtitle="Everyone registered on GoEvent." />
      {data && (
        <div className="stat-grid">
          {stats.map((s) => (
            <div key={s.role} className="stat-card card">
              <span className="stat-value">{s.count}</span>
              <span className="stat-label">{s.role === "user" ? "customers" : `${s.role}s`}</span>
            </div>
          ))}
        </div>
      )}
      <div className="toolbar">
        <div className="search">
          <MdSearch />
          <input className="input" placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className="input select" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="user">Customers</option>
          <option value="organizer">Organizers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading && <Spinner label="Loading users…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && users.length === 0 && <EmptyState icon={<MdOutlinePeopleAlt />} title="No users found" />}
      {data && users.length > 0 && (
        <div className="table-card card">
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td data-label="User">
                    <span className="user-cell">
                      <Avatar name={u.name} size={32} />
                      {u.name}
                      {u.id === user.id && <span className="muted small">(you)</span>}
                    </span>
                  </td>
                  <td data-label="Email">{u.email || "—"}</td>
                  <td data-label="Role">
                    <RoleBadge role={u.role} />
                  </td>
                  <td data-label="Actions" className="num">
                    {u.id !== user.id && (
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => setToDelete(u)}>
                        <MdDeleteOutline /> Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete user?"
        message={toDelete ? `${toDelete.name}'s account, venues and bookings will be removed permanently.` : ""}
        confirmLabel="Delete"
        danger
        onConfirm={remove}
      />
    </>
  );
}
