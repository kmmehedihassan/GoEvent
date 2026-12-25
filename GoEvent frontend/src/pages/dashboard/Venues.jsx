import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdAdd, MdOutlinePlace, MdOutlinePhone, MdSearch, MdDeleteOutline, MdEdit, MdClose } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { deleteVenue, getVenues } from "../../api/services";
import { errorMessage } from "../../api/client";
import { useAsync } from "../../hooks";
import { venueCover } from "../../utils/images";
import { formatBDT } from "../../utils/format";
import { EmptyState, ErrorState, PageHeader, Spinner } from "../../components/Feedback";
import ConfirmDialog from "../../components/ConfirmDialog";

function VenueCard({ venue, canManage, canBook, onDelete }) {
  const navigate = useNavigate();
  const minPrice = venue.events.length ? Math.min(...venue.events.map((e) => e.eventCost)) : null;
  return (
    <article className="venue-card">
      <Link to={`/dashboard/venues/${venue.id}`} className="venue-cover">
        <img src={venueCover(venue.id)} alt="" loading="lazy" />
        <span className="venue-place">
          <MdOutlinePlace /> {venue.place}
        </span>
      </Link>
      <div className="venue-body">
        <h3 className="venue-name">
          <Link to={`/dashboard/venues/${venue.id}`}>{venue.venueName}</Link>
        </h3>
        <p className="venue-meta">
          <MdOutlinePhone /> {venue.contact}
        </p>
        <div className="venue-tags">
          <span className="tag">{venue.events.length} events</span>
          <span className="tag">{venue.foods.filter((f) => f.what !== "service").length} foods</span>
          <span className="tag">{venue.foods.filter((f) => f.what === "service").length} services</span>
        </div>
        <div className="venue-footer">
          <div className="venue-price">
            {minPrice !== null ? (
              <>
                <small>from</small> {formatBDT(minPrice)}
              </>
            ) : (
              <small>No events yet</small>
            )}
          </div>
          <div className="row-gap-sm">
            {canBook && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => navigate(`/dashboard/book?venue=${venue.id}`)}
                disabled={!venue.events.length}
              >
                Book
              </button>
            )}
            {canManage && (
              <>
                <Link to={`/dashboard/venues/${venue.id}`} className="btn btn-outline btn-sm" aria-label="Edit venue">
                  <MdEdit />
                </Link>
                <button className="btn btn-danger-ghost btn-sm" onClick={() => onDelete(venue)} aria-label="Delete venue">
                  <MdDeleteOutline />
                </button>
              </>
            )}
            {!canBook && !canManage && (
              <Link to={`/dashboard/venues/${venue.id}`} className="btn btn-outline btn-sm">
                View
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Venues() {
  const { user, isAdmin, isCustomer } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(getVenues, []);
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const venues = data || [];
  const places = useMemo(() => [...new Set(venues.map((v) => v.place))].sort(), [venues]);

  const filtered = venues.filter((v) => {
    const q = query.trim().toLowerCase();
    const matches = !q || v.venueName.toLowerCase().includes(q) || v.place.toLowerCase().includes(q);
    return matches && (!place || v.place === place);
  });

  const mine = filtered.filter((v) => v.userId === user.id);
  const others = filtered.filter((v) => v.userId !== user.id);
  const showMine = !isCustomer && !isAdmin;

  const handleDelete = async () => {
    try {
      await deleteVenue(toDelete.id);
      toast.success(`"${toDelete.venueName}" was deleted.`);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const grid = (list, manage) => (
    <div className="venue-grid">
      {list.map((v) => (
        <VenueCard
          key={v.id}
          venue={v}
          canManage={manage || isAdmin}
          canBook={isCustomer}
          onDelete={setToDelete}
        />
      ))}
    </div>
  );

  return (
    <>
      <PageHeader
        title={isCustomer ? "Browse venues" : isAdmin ? "All venues" : "Manage venues"}
        subtitle={isCustomer ? "Find the right place for your next event." : "Create and maintain venue listings."}
        actions={
          !isCustomer && (
            <Link to="/dashboard/venues/new" className="btn btn-primary">
              <MdAdd /> Add venue
            </Link>
          )
        }
      />

      <div className="toolbar">
        <div className="search">
          <MdSearch />
          <input
            className="input"
            placeholder="Search by name or location"
            aria-label="Search venues"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
              <MdClose />
            </button>
          )}
        </div>
        <select className="input select" aria-label="Filter by location" value={place} onChange={(e) => setPlace(e.target.value)}>
          <option value="">All locations</option>
          {places.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>

      {!loading && !error && (query.trim() || place) && (
        <p className="result-count">
          Showing {filtered.length} of {venues.length} venues ·{" "}
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setQuery("");
              setPlace("");
            }}
          >
            Reset filters
          </button>
        </p>
      )}

      {loading && <Spinner label="Loading venues…" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && (
        <>
          {showMine && (
            <>
              <h2 className="section-title">My venues</h2>
              {mine.length ? (
                grid(mine, true)
              ) : (
                <EmptyState
                  icon={<MdOutlinePlace />}
                  title={venues.some((v) => v.userId === user.id) ? "No venues match your search" : "You have not added a venue yet"}
                  action={
                    <Link to="/dashboard/venues/new" className="btn btn-primary">
                      <MdAdd /> Add your first venue
                    </Link>
                  }
                />
              )}
              <h2 className="section-title">Other venues</h2>
            </>
          )}
          {(showMine ? others : filtered).length
            ? grid(showMine ? others : filtered, false)
            : <EmptyState icon={<MdOutlinePlace />} title="No venues found">Try a different search or location.</EmptyState>}
        </>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete venue?"
        message={toDelete ? `"${toDelete.venueName}" and all of its bookings will be removed permanently.` : ""}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
      />
    </>
  );
}
