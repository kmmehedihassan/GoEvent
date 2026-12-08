/**
 * Demo backend.
 *
 * Implements the same REST API as the Spring Boot server, but stores
 * everything in localStorage. It is used automatically when no API URL is
 * configured, so the static site (e.g. on GitHub Pages) is fully usable.
 */
import { AxiosError } from "axios";

const STORAGE_KEY = "goevent-demo-db-v1";

// ------------------------------------------------------------------ storage

function seed() {
  const db = {
    seq: { user: 0, venue: 0, event: 0, food: 0, booking: 0 },
    users: [],
    venues: [],
    bookings: [],
    profiles: {},
  };
  const nextId = (k) => ++db.seq[k];
  const addUser = (name, email, password, role) => {
    const user = { id: nextId("user"), name, email, password, role };
    db.users.push(user);
    return user;
  };
  addUser("admin", "admin@goevent.app", "admin123", "admin");
  const organizer = addUser("organizer", "organizer@goevent.app", "organizer123", "organizer");
  addUser("user", "user@goevent.app", "user123", "user");

  const addVenue = (venueName, place, contact, events, foods) => {
    db.venues.push({
      id: nextId("venue"),
      venueName,
      place,
      contact,
      userId: organizer.id,
      events: events.map(([eventName, eventCost]) => ({ id: nextId("event"), eventName, eventCost })),
      foods: foods.map(([serviceName, serviceCost, what]) => ({
        id: nextId("food"),
        serviceName,
        serviceCost,
        what,
      })),
    });
  };

  addVenue(
    "Royal Garden Convention Hall",
    "Dhaka",
    "+880 1711-000001",
    [
      ["Wedding Reception", 150000],
      ["Birthday Party", 40000],
      ["Corporate Seminar", 80000],
    ],
    [
      ["Kacchi Biryani", 650, "food"],
      ["Chicken Roast", 250, "food"],
      ["Dessert Platter", 180, "food"],
      ["Stage Decoration", 25000, "service"],
      ["Photography & Video", 18000, "service"],
      ["Sound System", 10000, "service"],
    ]
  );
  addVenue(
    "Lakeview Banquet",
    "Dhaka",
    "+880 1711-000002",
    [
      ["Engagement Ceremony", 60000],
      ["Anniversary Dinner", 35000],
    ],
    [
      ["Set Menu (Bengali)", 550, "food"],
      ["Mocktail Bar", 150, "food"],
      ["Floral Decoration", 20000, "service"],
      ["Live Music Band", 30000, "service"],
    ]
  );
  addVenue(
    "Seaside Pavilion",
    "Chattogram",
    "+880 1811-000003",
    [
      ["Beach Wedding", 180000],
      ["Concert Night", 120000],
    ],
    [
      ["Seafood Buffet", 900, "food"],
      ["BBQ Station", 450, "food"],
      ["Lighting & Effects", 35000, "service"],
      ["Security Team", 12000, "service"],
    ]
  );
  addVenue(
    "Green Valley Resort",
    "Sylhet",
    "+880 1911-000004",
    [
      ["Destination Wedding", 200000],
      ["Corporate Retreat", 95000],
    ],
    [
      ["Tea Garden Breakfast", 300, "food"],
      ["Traditional Lunch", 500, "food"],
      ["Guest Transport", 25000, "service"],
      ["Event Host / MC", 8000, "service"],
    ]
  );
  return db;
}

let memoryDb = null;

function load() {
  if (memoryDb) return memoryDb;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) memoryDb = JSON.parse(raw);
  } catch (e) {
    memoryDb = null;
  }
  if (!memoryDb) {
    memoryDb = seed();
    save(memoryDb);
  }
  return memoryDb;
}

function save(db) {
  memoryDb = db;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    // storage full or blocked: keep working in memory
  }
}

export function resetDemoData() {
  memoryDb = seed();
  save(memoryDb);
}

// ------------------------------------------------------------------ helpers

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const notFound = (what, id) => new HttpError(404, `${what} not found with id: ${id}`);
const bad = (message) => new HttpError(400, message);

const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

const today = () => new Date().toISOString().slice(0, 10);

function venueDto(db, venue) {
  const owner = db.users.find((u) => u.id === venue.userId);
  return {
    ...venue,
    events: venue.events.map((e) => ({ ...e })),
    foods: venue.foods.map((f) => ({ ...f })),
    ownerName: owner ? owner.name : null,
  };
}

function bookingDto(db, booking) {
  const venue = db.venues.find((v) => v.id === booking.venueId);
  const user = db.users.find((u) => u.id === booking.userId);
  return {
    ...booking,
    venue: venue
      ? { id: venue.id, venueName: venue.venueName, place: venue.place, contact: venue.contact }
      : { id: booking.venueId, venueName: "Deleted venue", place: "", contact: "" },
    customerName: user ? user.name : null,
  };
}

function findUser(db, id) {
  const user = db.users.find((u) => u.id === Number(id));
  if (!user) throw notFound("User", id);
  return user;
}

function findVenue(db, id) {
  const venue = db.venues.find((v) => v.id === Number(id));
  if (!venue) throw notFound("Venue", id);
  return venue;
}

function findBooking(db, id) {
  const booking = db.bookings.find((b) => b.id === Number(id));
  if (!booking) throw notFound("Booking", id);
  return booking;
}

const isBlank = (s) => !s || !String(s).trim();

function applyVenueRequest(db, venue, body) {
  const v = body.venueDto || {};
  if (isBlank(v.venueName) || isBlank(v.place) || isBlank(v.contact)) {
    throw bad("Venue name, place and contact are required");
  }
  const events = body.eventDtoList || [];
  const foods = body.foodorServicesList || [];
  if (events.some((e) => isBlank(e.eventName))) throw bad("Every event needs a name");
  if (foods.some((f) => isBlank(f.serviceName))) throw bad("Every food/service needs a name");

  venue.venueName = v.venueName.trim();
  venue.place = v.place.trim();
  venue.contact = v.contact.trim();

  const used = (pred) => db.bookings.some(pred);

  const oldEvents = venue.events || [];
  const keptEvents = events.map((e) => {
    const existing = e.id && oldEvents.find((o) => o.id === e.id);
    return {
      id: existing ? existing.id : ++db.seq.event,
      eventName: e.eventName.trim(),
      eventCost: Math.max(0, Number(e.eventCost) || 0),
    };
  });
  // removed events that are referenced by bookings are kept
  oldEvents.forEach((o) => {
    if (!keptEvents.some((k) => k.id === o.id) && used((b) => b.event && b.event.id === o.id)) {
      keptEvents.push(o);
    }
  });
  venue.events = keptEvents;

  const oldFoods = venue.foods || [];
  const keptFoods = foods.map((f) => {
    const existing = f.id && oldFoods.find((o) => o.id === f.id);
    return {
      id: existing ? existing.id : ++db.seq.food,
      serviceName: f.serviceName.trim(),
      serviceCost: Math.max(0, Number(f.serviceCost) || 0),
      what: f.what === "service" ? "service" : "food",
    };
  });
  oldFoods.forEach((o) => {
    if (!keptFoods.some((k) => k.id === o.id) && used((b) => b.food.some((x) => x.id === o.id))) {
      keptFoods.push(o);
    }
  });
  venue.foods = keptFoods;
}

function deleteVenue(db, venueId) {
  db.bookings = db.bookings.filter((b) => b.venueId !== venueId);
  db.venues = db.venues.filter((v) => v.id !== venueId);
}

function overlaps(db, venueId, start, end) {
  return db.bookings.some(
    (b) =>
      b.venueId === venueId && b.status !== "cancelled" && b.startDate <= end && b.endDate >= start
  );
}

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(bad("Could not read the uploaded file"));
    reader.readAsDataURL(file);
  });

// ------------------------------------------------------------------ routes

const routes = [
  // ---- users
  [
    "post",
    /^\/api\/users\/register$/,
    (db, m, body) => {
      const name = (body.name || "").trim();
      if (name.length < 3) throw bad("Username must be at least 3 characters");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email || "")) throw bad("Please enter a valid email address");
      if (!body.password || body.password.length < 6) throw bad("Password must be at least 6 characters");
      if (!["user", "organizer"].includes(body.role)) throw bad("Please select a valid role");
      if (db.users.some((u) => u.name.toLowerCase() === name.toLowerCase())) throw bad("Username already exists");
      const user = { id: ++db.seq.user, name, email: body.email.trim(), password: body.password, role: body.role };
      db.users.push(user);
      return { message: "Registration successful. You can log in now.", success: true, id: user.id, data: publicUser(user) };
    },
  ],
  [
    "post",
    /^\/api\/users\/login$/,
    (db, m, body) => {
      const name = (body.name || "").trim().toLowerCase();
      const user = db.users.find((u) => u.name.toLowerCase() === name);
      if (!user || user.password !== body.password) {
        return { message: "Invalid username or password", success: false };
      }
      return { message: "Log in successful", success: true, id: user.id, data: publicUser(user) };
    },
  ],
  ["get", /^\/api\/users\/all$/, (db) => db.users.map(publicUser)],
  [
    "get",
    /^\/api\/users\/username\/(.+)$/,
    (db, m) => {
      const name = decodeURIComponent(m[1]).toLowerCase();
      const user = db.users.find((u) => u.name.toLowerCase() === name);
      if (!user) throw new HttpError(404, "User not found");
      return publicUser(user);
    },
  ],
  ["get", /^\/api\/users\/(\d+)$/, (db, m) => publicUser(findUser(db, m[1]))],
  [
    "delete",
    /^\/api\/users\/(\d+)$/,
    (db, m) => {
      const user = findUser(db, m[1]);
      db.bookings = db.bookings.filter((b) => b.userId !== user.id);
      db.venues.filter((v) => v.userId === user.id).forEach((v) => deleteVenue(db, v.id));
      delete db.profiles[user.id];
      db.users = db.users.filter((u) => u.id !== user.id);
      return { message: "User deleted successfully", success: true };
    },
  ],

  // ---- profile
  [
    "get",
    /^\/api\/personalInfo\/(\d+)\/picture$/,
    (db, m) => {
      const profile = db.profiles[findUser(db, m[1]).id];
      if (!profile || !profile.picture) throw new HttpError(404, "No picture");
      return profile.picture;
    },
  ],
  [
    "post",
    /^\/api\/personalInfo\/(\d+)\/picture$/,
    async (db, m, body) => {
      const user = findUser(db, m[1]);
      const file = body instanceof FormData ? body.get("file") : null;
      if (!file) throw bad("Please choose an image");
      if (!file.type.startsWith("image/")) throw bad("Only image files are allowed");
      const picture = await fileToDataUrl(file);
      db.profiles[user.id] = { ...(db.profiles[user.id] || { email: user.email }), picture };
      return { message: "Profile picture updated", success: true };
    },
  ],
  [
    "get",
    /^\/api\/personalInfo\/(\d+)$/,
    (db, m) => {
      const user = findUser(db, m[1]);
      const { picture, ...profile } = db.profiles[user.id] || { email: user.email };
      return { ...profile, hasPicture: !!picture };
    },
  ],
  [
    "post",
    /^\/api\/personalInfo\/(\d+)$/,
    (db, m, body) => {
      const user = findUser(db, m[1]);
      const fields = ["firstname", "lastname", "email", "gender", "phone", "address"];
      const current = db.profiles[user.id] || {};
      const next = { ...current };
      fields.forEach((f) => (next[f] = body[f] || ""));
      if (!isBlank(body.email)) user.email = body.email.trim();
      db.profiles[user.id] = next;
      const { picture, ...profile } = next;
      return { ...profile, hasPicture: !!picture };
    },
  ],

  // ---- venues
  ["get", /^\/api\/venues\/all$/, (db) => db.venues.map((v) => venueDto(db, v))],
  [
    "get",
    /^\/api\/venues\/all\/(.+)$/,
    (db, m) => {
      const place = decodeURIComponent(m[1]).toLowerCase();
      return db.venues
        .filter((v) => v.place.toLowerCase() === place)
        .sort((a, b) => a.venueName.localeCompare(b.venueName))
        .map((v) => venueDto(db, v));
    },
  ],
  [
    "get",
    /^\/api\/venues\/places$/,
    (db) => [...new Set(db.venues.map((v) => v.place))].sort((a, b) => a.localeCompare(b)),
  ],
  [
    "post",
    /^\/api\/venues\/events$/,
    (db, m, body) => {
      findUser(db, body.userId);
      const venue = { id: 0, userId: Number(body.userId), events: [], foods: [] };
      applyVenueRequest(db, venue, body);
      venue.id = ++db.seq.venue;
      db.venues.push(venue);
      return venueDto(db, venue);
    },
  ],
  [
    "post",
    /^\/api\/venues\/events\/(\d+)$/,
    (db, m, body) => {
      const venue = findVenue(db, m[1]);
      applyVenueRequest(db, venue, body);
      return venueDto(db, venue);
    },
  ],
  [
    "delete",
    /^\/api\/venues\/del\/(\d+)$/,
    (db, m) => {
      const venue = findVenue(db, m[1]);
      deleteVenue(db, venue.id);
      return { message: "Venue deleted", success: true, id: venue.id };
    },
  ],

  // ---- bookings
  [
    "post",
    /^\/api\/venues\/bookings$/,
    (db, m, body) => {
      const user = findUser(db, body.userId);
      const venue = findVenue(db, body.venueId);
      const event = venue.events.find((e) => e.id === Number(body.eventId));
      if (!event) throw bad("The selected event is not offered by this venue");
      const guests = Number(body.guests) || 0;
      if (guests <= 0) throw bad("Number of guests must be at least 1");
      const { startDate, endDate } = body;
      if (!startDate || !endDate) throw bad("Please select a start and an end date");
      if (endDate < startDate) throw bad("End date must be on or after the start date");
      if (startDate < today()) throw bad("You cannot book a date in the past");
      if (overlaps(db, venue.id, startDate, endDate)) {
        return {
          message: "This venue is already booked for some of the selected dates. Please pick other dates.",
          success: false,
        };
      }
      const ids = [...(body.foodIds || []), ...(body.serviceIds || [])].map(Number);
      const items = venue.foods.filter((f) => ids.includes(f.id));
      const foodCost = items.filter((f) => f.what !== "service").reduce((s, f) => s + f.serviceCost, 0) * guests;
      const serviceCost = items.filter((f) => f.what === "service").reduce((s, f) => s + f.serviceCost, 0);
      const booking = {
        id: ++db.seq.booking,
        place: venue.place,
        venueId: venue.id,
        userId: user.id,
        event: { ...event },
        guests,
        food: items.map((f) => ({ ...f })),
        eventCost: event.eventCost,
        foodCost,
        serviceCost,
        totalCost: event.eventCost + foodCost + serviceCost,
        startDate,
        endDate,
        createdAt: today(),
        status: "pending",
      };
      db.bookings.push(booking);
      return { message: "Booking placed successfully", success: true, id: booking.id, data: bookingDto(db, booking) };
    },
  ],
  [
    "get",
    /^\/api\/venues\/bookings\/user\/(\d+)$/,
    (db, m) => {
      const user = findUser(db, m[1]);
      return db.bookings
        .filter((b) => b.userId === user.id)
        .sort((a, b) => b.startDate.localeCompare(a.startDate))
        .map((b) => bookingDto(db, b));
    },
  ],
  [
    "get",
    /^\/api\/venues\/bookings\/username\/(.+)$/,
    (db, m) => {
      const name = decodeURIComponent(m[1]).toLowerCase();
      const user = db.users.find((u) => u.name.toLowerCase() === name);
      if (!user) return [];
      return db.bookings
        .filter((b) => b.userId === user.id)
        .sort((a, b) => b.startDate.localeCompare(a.startDate))
        .map((b) => bookingDto(db, b));
    },
  ],
  [
    "get",
    /^\/api\/venues\/bookings\/venue\/(\d+)$/,
    (db, m) => {
      const venue = findVenue(db, m[1]);
      return db.bookings
        .filter((b) => b.venueId === venue.id)
        .sort((a, b) => b.startDate.localeCompare(a.startDate))
        .map((b) => bookingDto(db, b));
    },
  ],
  ["get", /^\/api\/venues\/bookings\/(\d+)$/, (db, m) => bookingDto(db, findBooking(db, m[1]))],
  [
    "delete",
    /^\/api\/venues\/bookings\/(\d+)$/,
    (db, m) => {
      const booking = findBooking(db, m[1]);
      db.bookings = db.bookings.filter((b) => b.id !== booking.id);
      return { message: "Booking deleted", success: true };
    },
  ],
  [
    "put",
    /^\/api\/venues\/booking\/(\d+)$/,
    (db, m, body) => {
      const booking = findBooking(db, m[1]);
      if (!["pending", "completed", "cancelled"].includes(body.status)) {
        throw bad(`Unknown booking status: ${body.status}`);
      }
      booking.status = body.status;
      return bookingDto(db, booking);
    },
  ],
  ["get", /^\/api\/venues\/(\d+)$/, (db, m) => venueDto(db, findVenue(db, m[1]))],
];

// ------------------------------------------------------------------ adapter

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function demoAdapter(config) {
  await delay(150); // feel like a network call
  const method = (config.method || "get").toLowerCase();
  const path = (config.url || "").replace(/^https?:\/\/[^/]+/, "").split("?")[0].replace(/^\/?/, "/");

  let body = config.data;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (e) {
      // leave as is
    }
  }
  body = body || {};

  const respond = (status, data) => ({
    data,
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: { "content-type": "application/json" },
    config,
    request: {},
  });

  const route = routes.find(([m, re]) => m === method && re.test(path));
  if (!route) {
    const response = respond(404, { message: `No demo route for ${method.toUpperCase()} ${path}`, success: false });
    throw new AxiosError(response.data.message, "ERR_BAD_REQUEST", config, {}, response);
  }

  // work on a copy so a failing request does not leave half-applied changes
  const db = JSON.parse(JSON.stringify(load()));
  try {
    const data = await route[2](db, path.match(route[1]), body);
    if (method !== "get") save(db);
    return respond(200, data);
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    const response = respond(status, { message: err.message, success: false });
    throw new AxiosError(err.message, status >= 500 ? "ERR_BAD_RESPONSE" : "ERR_BAD_REQUEST", config, {}, response);
  }
}
