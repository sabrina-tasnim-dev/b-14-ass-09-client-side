// End-to-end / API tests for Technician Service Management.
//
// The suite boots the real Express API (MongoDB) and the real Next.js server,
// then exercises the whole path: better-auth sign-up -> JWT -> role grant ->
// service CRUD -> public catalogue -> server-rendered service page.
//
// Run with: npm run test:api  (requires both ports free; the suite owns the
// servers it starts and shuts them down afterwards).

import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { after, before, describe, it } from "node:test"
import { setTimeout as delay } from "node:timers/promises"
import { MongoClient, ObjectId } from "mongodb"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const SERVER_ROOT = path.resolve(ROOT, "..", "server-side")
const NEXT_ORIGIN = "http://localhost:3000"
const API_ORIGIN = "http://localhost:5000"
const READY_TIMEOUT_MS = 60_000

const stamp = Date.now().toString(36)
const TECH_A = {
  name: "Ada Technician",
  email: `ada-tech-${stamp}@example.com`,
  password: "Password123!",
}
const TECH_B = {
  name: "Ben Technician",
  email: `ben-tech-${stamp}@example.com`,
  password: "Password123!",
}
const CUSTOMER = {
  name: "Cara Customer",
  email: `cara-cust-${stamp}@example.com`,
  password: "Password123!",
}

const TINY_IMAGE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="

const NEW_SERVICE = {
  title: "E2E Screen Replacement",
  category: "smartphone",
  description:
    "End to end replacement of a cracked smartphone screen with warranty on workmanship.",
  image: TINY_IMAGE,
  basePrice: "49.50",
  estimatedDuration: "1-2 hours",
  serviceMode: "home-visit",
  serviceArea: "Downtown & Midtown",
}

const ctx = {
  nextProc: null,
  apiProc: null,
  ownsNext: false,
  ownsApi: false,
  nextLog: "",
  apiLog: "",
  db: null,
  client: null,
  techA: null,
  techB: null,
  customer: null,
  serviceId: null,
}

function readEnvFile(file) {
  const values = {}
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (match) values[match[1]] = match[2]
  }
  return values
}

async function isUp(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000) })
    return response.status < 500
  } catch {
    return false
  }
}

async function waitFor(label, url, isAlive) {
  const startedAt = Date.now()
  while (Date.now() - startedAt < READY_TIMEOUT_MS) {
    if (!isAlive()) {
      throw new Error(
        `${label} exited before it became ready.\n--- stdout/stderr ---\n${
          label === "next" ? ctx.nextLog : ctx.apiLog
        }`
      )
    }
    if (await isUp(url)) return
    await delay(400)
  }
  throw new Error(
    `${label} never became ready.\n--- stdout/stderr ---\n${
      label === "next" ? ctx.nextLog : ctx.apiLog
    }`
  )
}

async function request(url, options = {}) {
  const response = await fetch(url, options)
  const text = await response.text()
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = text
  }
  return { status: response.status, body, text, headers: response.headers }
}

function sessionCookie(headers) {
  const setCookies = typeof headers.getSetCookie === "function"
    ? headers.getSetCookie()
    : []
  return setCookies.map((cookie) => cookie.split(";")[0]).join("; ")
}

async function createAccount(account) {
  const response = await fetch(`${NEXT_ORIGIN}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: NEXT_ORIGIN,
      referer: `${NEXT_ORIGIN}/sign-up`,
    },
    body: JSON.stringify(account),
  })

  const text = await response.text()
  if (!response.ok) {
    throw new Error(`sign-up failed (${response.status}): ${text}`)
  }

  let cookie = sessionCookie(response.headers)
  if (!cookie) {
    const token = JSON.parse(text)?.token
    if (!token) throw new Error(`sign-up returned no session: ${text}`)
    cookie = `better-auth.session_token=${encodeURIComponent(token)}`
  }
  return cookie
}

async function getJwt(cookie) {
  const response = await fetch(`${NEXT_ORIGIN}/api/auth/token`, {
    headers: { cookie, origin: NEXT_ORIGIN },
  })
  const text = await response.text()
  if (!response.ok) {
    throw new Error(`token endpoint failed (${response.status}): ${text}`)
  }
  return JSON.parse(text).token
}

function decodeJwtPayload(token) {
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
  return JSON.parse(Buffer.from(payload, "base64").toString("utf8"))
}

async function signIn(account) {
  const cookie = await createAccount(account)
  const token = await getJwt(cookie)
  return { cookie, token, claims: decodeJwtPayload(token) }
}

function api(method, pathSuffix, token, body) {
  return request(`${API_ORIGIN}${pathSuffix}`, {
    method,
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

// JSON round-trips Mongo ids as strings, so direct DB writes need the
// ObjectId form to match the stored document.
function serviceOid() {
  return new ObjectId(ctx.serviceId)
}

before(async () => {
  if (await isUp(NEXT_ORIGIN)) {
    throw new Error(
      `Port 3000 is already in use - stop the running server before running these tests.`
    )
  }
  if (await isUp(API_ORIGIN)) {
    throw new Error(
      `Port 5000 is already in use - stop the running server before running these tests.`
    )
  }

  const env = readEnvFile(path.join(ROOT, ".env.local"))
  assert.ok(env.MONGODB_URI, "MONGODB_URI must be set in .env.local")

  ctx.apiProc = spawn(process.execPath, ["index.js"], {
    cwd: SERVER_ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: process.env,
  })
  ctx.ownsApi = true
  ctx.apiProc.stdout.on("data", (chunk) => {
    ctx.apiLog += chunk.toString()
  })
  ctx.apiProc.stderr.on("data", (chunk) => {
    ctx.apiLog += chunk.toString()
  })

  const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next")
  ctx.nextProc = spawn(process.execPath, [nextBin, "start", "-p", "3000"], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: process.env,
  })
  ctx.ownsNext = true
  ctx.nextProc.stdout.on("data", (chunk) => {
    ctx.nextLog += chunk.toString()
  })
  ctx.nextProc.stderr.on("data", (chunk) => {
    ctx.nextLog += chunk.toString()
  })

  const alive = () =>
    ctx.apiProc.exitCode === null && ctx.nextProc.exitCode === null

  await waitFor("next", NEXT_ORIGIN, alive)
  await waitFor("api", API_ORIGIN, alive)

  ctx.client = new MongoClient(env.MONGODB_URI)
  await ctx.client.connect()
  ctx.db = ctx.client.db("fixmate")

  // better-auth stores the role as an additional user field and the sign-up
  // endpoint cannot write it (input: false), so the test grants the role the
  // same way the admin role switch would. Tokens are re-minted afterwards so
  // the JWT claims carry the new role (and to stay inside the sign-up rate
  // limit).
  ctx.techA = await signIn(TECH_A)
  ctx.techB = await signIn(TECH_B)
  ctx.customer = await signIn(CUSTOMER)

  assert.equal(ctx.techA.claims.role, "customer")
  assert.equal(ctx.customer.claims.role, "customer")

  await ctx.db
    .collection("user")
    .updateOne({ email: TECH_A.email }, { $set: { role: "technician" } })
  await ctx.db
    .collection("user")
    .updateOne({ email: TECH_B.email }, { $set: { role: "technician" } })

  for (const account of [ctx.techA, ctx.techB]) {
    account.token = await getJwt(account.cookie)
    account.claims = decodeJwtPayload(account.token)
  }

  assert.equal(ctx.techA.claims.role, "technician")
  assert.equal(ctx.techB.claims.role, "technician")
  assert.equal(ctx.customer.claims.role, "customer")
})

after(async () => {
  try {
    if (ctx.db) {
      await ctx.db
        .collection("services")
        .deleteMany({ technicianEmail: { $in: [TECH_A.email, TECH_B.email] } })
      const users = await ctx.db
        .collection("user")
        .find({
          email: { $in: [TECH_A.email, TECH_B.email, CUSTOMER.email] },
        })
        .toArray()
      const ids = users.map((user) => user._id)
      if (ids.length) {
        await ctx.db.collection("session").deleteMany({ userId: { $in: ids } })
        await ctx.db.collection("account").deleteMany({ userId: { $in: ids } })
        await ctx.db.collection("user").deleteMany({ _id: { $in: ids } })
      }
    }
  } finally {
    await ctx.client?.close()
    for (const proc of [ctx.nextProc, ctx.apiProc]) {
      if (proc && proc.exitCode === null) {
        proc.kill("SIGTERM")
      }
    }
    // Give the children a moment to exit before the test process ends.
    await delay(500)
  }
})

describe("Technician service management", () => {
  it("rejects GET /api/services/mine without a token", async () => {
    const { status, body } = await api("GET", "/api/services/mine")
    assert.equal(status, 401)
    assert.equal(body.success, undefined)
  })

  it("rejects GET /api/services/mine for a customer account", async () => {
    const { status } = await api("GET", "/api/services/mine", ctx.customer.token)
    assert.equal(status, 403)
  })

  it("returns only the signed-in technician's own services", async () => {
    const { status, body } = await api(
      "GET",
      "/api/services/mine",
      ctx.techA.token
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.count, 0)
    assert.deepEqual(body.services, [])
  })

  it("rejects POST /api/services without a token", async () => {
    const { status } = await api("POST", "/api/services", null, NEW_SERVICE)
    assert.equal(status, 401)
  })

  it("rejects POST /api/services from a customer account", async () => {
    const { status } = await api(
      "POST",
      "/api/services",
      ctx.customer.token,
      NEW_SERVICE
    )
    assert.equal(status, 403)
  })

  it("creates a pending, available service for a technician", async () => {
    const { status, body } = await api(
      "POST",
      "/api/services",
      ctx.techA.token,
      NEW_SERVICE
    )
    assert.equal(status, 201)
    assert.equal(body.success, true)
    assert.equal(body.service.approvalStatus, "pending")
    assert.equal(body.service.isAvailable, true)
    assert.equal(body.service.technicianEmail, TECH_A.email)
    assert.equal(body.service.technicianName, TECH_A.name)
    assert.equal(body.service.basePrice, 49.5)
    // Free text durations such as "1-2 hours" must survive storage.
    assert.equal(body.service.estimatedDuration, "1-2 hours")
    ctx.serviceId = body.service._id
    assert.ok(ctx.serviceId)
  })

  it("rejects an incomplete service payload with 400", async () => {
    const { status, body } = await api(
      "POST",
      "/api/services",
      ctx.techA.token,
      { ...NEW_SERVICE, title: "" }
    )
    assert.equal(status, 400)
    assert.equal(
      body.message,
      "Please provide all required service information."
    )
  })

  it("keeps a pending service out of the public catalogue", async () => {
    const { status, body } = await api("GET", "/api/services")
    assert.equal(status, 200)
    const ids = (body.services ?? []).map((service) => service._id)
    assert.ok(!ids.includes(ctx.serviceId))
  })

  it("lists the new service under GET /api/services/mine", async () => {
    const { status, body } = await api(
      "GET",
      "/api/services/mine",
      ctx.techA.token
    )
    assert.equal(status, 200)
    assert.equal(body.count, 1)
    assert.equal(body.services[0]._id, ctx.serviceId)
    assert.equal(body.services[0].approvalStatus, "pending")
  })

  it("does not leak the service to another technician", async () => {
    const { status, body } = await api(
      "GET",
      "/api/services/mine",
      ctx.techB.token
    )
    assert.equal(status, 200)
    assert.equal(body.count, 0)
  })

  it("rejects edits from a different technician with 404", async () => {
    const { status } = await api(
      "PATCH",
      `/api/services/${ctx.serviceId}`,
      ctx.techB.token,
      { title: "Hijacked title" }
    )
    assert.equal(status, 404)
  })

  it("rejects edits from a customer with 403", async () => {
    const { status } = await api(
      "PATCH",
      `/api/services/${ctx.serviceId}`,
      ctx.customer.token,
      { title: "Hijacked title" }
    )
    assert.equal(status, 403)
  })

  it("rejects an invalid service id with 400", async () => {
    const { status } = await api(
      "PATCH",
      "/api/services/not-an-object-id",
      ctx.techA.token,
      { title: "Anything" }
    )
    assert.equal(status, 400)
  })

  it("returns an approved service to pending when its details change", async () => {
    await ctx.db
      .collection("services")
      .updateOne(
        { _id: serviceOid() },
        { $set: { approvalStatus: "approved" } }
      )

    const approvedList = await api("GET", "/api/services")
    assert.ok(
      (approvedList.body.services ?? []).some(
        (service) => service._id === ctx.serviceId
      ),
      "approved service should be publicly listed"
    )

    const { status, body } = await api(
      "PATCH",
      `/api/services/${ctx.serviceId}`,
      ctx.techA.token,
      {
        title: "E2E Screen Replacement v2",
        basePrice: "59.50",
        estimatedDuration: "2-3 hours",
      }
    )
    assert.equal(status, 200)
    assert.equal(body.service.approvalStatus, "pending")
    assert.equal(body.service.title, "E2E Screen Replacement v2")
    assert.equal(body.service.basePrice, 59.5)
    assert.equal(body.service.estimatedDuration, "2-3 hours")

    const afterEdit = await api("GET", "/api/services")
    assert.ok(
      !(afterEdit.body.services ?? []).some(
        (service) => service._id === ctx.serviceId
      ),
      "an edited service must leave the public catalogue until re-approved"
    )
  })

  it("rejects a PATCH that carries no service details", async () => {
    const { status } = await api(
      "PATCH",
      `/api/services/${ctx.serviceId}`,
      ctx.techA.token,
      {}
    )
    assert.equal(status, 400)
  })

  it("toggles availability without changing the approval status", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/services/${ctx.serviceId}/availability`,
      ctx.techA.token,
      { isAvailable: false }
    )
    assert.equal(status, 200)
    assert.equal(body.service.isAvailable, false)
    assert.equal(body.service.approvalStatus, "pending")
    assert.equal(body.service.title, "E2E Screen Replacement v2")
  })

  it("rejects a non-boolean availability payload with 400", async () => {
    const { status } = await api(
      "PATCH",
      `/api/services/${ctx.serviceId}/availability`,
      ctx.techA.token,
      { isAvailable: "yes" }
    )
    assert.equal(status, 400)
  })

  it("hides an unavailable service even after it is approved", async () => {
    await ctx.db.collection("services").updateOne(
      { _id: serviceOid() },
      { $set: { approvalStatus: "approved", isAvailable: false } }
    )

    const { body } = await api("GET", "/api/services")
    assert.ok(
      !(body.services ?? []).some((service) => service._id === ctx.serviceId),
      "unavailable services must stay out of the public catalogue"
    )

    // The public detail endpoint follows the same approved + available rule.
    const detail = await api("GET", `/api/services/${ctx.serviceId}`)
    assert.equal(detail.status, 404)
  })

  it("serves the approved service page end to end", async () => {
    await ctx.db
      .collection("services")
      .updateOne({ _id: serviceOid() }, { $set: { isAvailable: true } })

    const { status, body } = await api("GET", "/api/services")
    assert.equal(status, 200)
    assert.ok(
      (body.services ?? []).some((service) => service._id === ctx.serviceId)
    )

    const detail = await api("GET", `/api/services/${ctx.serviceId}`)
    assert.equal(detail.status, 200)
    assert.equal(detail.body.service.title, "E2E Screen Replacement v2")

    const page = await fetch(`${NEXT_ORIGIN}/services/${ctx.serviceId}`)
    assert.equal(page.status, 200)
    const html = await page.text()
    assert.match(html, /E2E Screen Replacement v2/)
    // The detail page renders the stored price and duration verbatim.
    assert.match(html, /59\.5/)
    assert.match(html, /2-3 hours/)
  })

  it("rejects DELETE from a non-owner", async () => {
    const { status } = await api(
      "DELETE",
      `/api/services/${ctx.serviceId}`,
      ctx.techB.token
    )
    assert.equal(status, 404)

    const stillThere = await api(
      "GET",
      "/api/services/mine",
      ctx.techA.token
    )
    assert.equal(stillThere.body.count, 1)
  })

  it("deletes the service for its owner and removes it from the list", async () => {
    const { status, body } = await api(
      "DELETE",
      `/api/services/${ctx.serviceId}`,
      ctx.techA.token
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)

    const mine = await api("GET", "/api/services/mine", ctx.techA.token)
    assert.equal(mine.body.count, 0)

    const gone = await api("GET", `/api/services/${ctx.serviceId}`)
    assert.equal(gone.status, 404)

    const repeat = await api(
      "DELETE",
      `/api/services/${ctx.serviceId}`,
      ctx.techA.token
    )
    assert.equal(repeat.status, 404)
  })
})

// Local calendar date `days` from today, as YYYY-MM-DD (never UTC, which
// could land in the past for testers east of Greenwich).
function plusDaysIso(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

const NEW_BOOKING = {
  customerPhone: "01712345678",
  address: "12 River Lane, Downtown",
  preferredDate: plusDaysIso(2),
  problemDescription:
    "The phone screen flickers whenever the brightness is turned up past halfway.",
}

describe("Technician booking requests", () => {
  let bookingServiceId = null
  let bookingId = null

  async function createBookingService() {
    const { status, body } = await api(
      "POST",
      "/api/services",
      ctx.techA.token,
      { ...NEW_SERVICE, title: "E2E Booking Screen Replacement" }
    )
    assert.equal(status, 201)

    // Customers can only book approved, available listings.
    await ctx.db
      .collection("services")
      .updateOne(
        { _id: new ObjectId(body.service._id) },
        { $set: { approvalStatus: "approved", isAvailable: true } }
      )

    bookingServiceId = body.service._id
    return bookingServiceId
  }

  async function createBooking() {
    const { status, body } = await api(
      "POST",
      "/api/bookings",
      ctx.customer.token,
      { ...NEW_BOOKING, serviceId: bookingServiceId }
    )
    assert.equal(status, 201)
    assert.equal(body.booking.status, "requested")
    assert.equal(body.booking.technicianEmail, TECH_A.email)
    bookingId = body.booking._id
    return bookingId
  }

  after(async () => {
    if (!ctx.db) return
    // Every booking in this suite is made by the shared test customer.
    await ctx.db
      .collection("bookings")
      .deleteMany({ customerEmail: CUSTOMER.email })
    if (bookingServiceId) {
      await ctx.db
        .collection("services")
        .deleteOne({ _id: new ObjectId(bookingServiceId) })
    }
  })

  it("rejects GET /api/bookings/technician without a token", async () => {
    const { status } = await api("GET", "/api/bookings/technician")
    assert.equal(status, 401)
  })

  it("rejects GET /api/bookings/technician for a customer account", async () => {
    const { status } = await api(
      "GET",
      "/api/bookings/technician",
      ctx.customer.token
    )
    assert.equal(status, 403)
  })

  it("returns an empty request list for a technician with no bookings", async () => {
    await createBookingService()

    const { status, body } = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.deepEqual(
      (body.bookings ?? []).map((booking) => booking._id),
      []
    )
  })

  it("does not leak another technician's requests", async () => {
    await createBooking()

    const { status, body } = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techB.token
    )
    assert.equal(status, 200)
    assert.ok(
      !(body.bookings ?? []).some((booking) => booking._id === bookingId),
      "techB must not see a booking assigned to techA"
    )
  })

  it("lists the requested booking for its assigned technician", async () => {
    const { status, body } = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.equal(status, 200)
    assert.equal(body.count, 1)
    assert.equal(body.bookings[0]._id, bookingId)
    assert.equal(body.bookings[0].status, "requested")
    assert.equal(body.bookings[0].customerEmail, CUSTOMER.email)
  })

  it("rejects accept with an invalid booking id", async () => {
    const { status } = await api(
      "PATCH",
      "/api/bookings/not-an-object-id/accept",
      ctx.techA.token
    )
    assert.equal(status, 400)
  })

  it("rejects accept from a customer account", async () => {
    const { status } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/accept`,
      ctx.customer.token
    )
    assert.equal(status, 403)

    const still = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.equal(still.body.bookings[0].status, "requested")
  })

  it("rejects accept from a different technician with 404", async () => {
    const { status } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/accept`,
      ctx.techB.token
    )
    assert.equal(status, 404)

    const still = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.equal(still.body.bookings[0].status, "requested")
  })

  it("lets the assigned technician accept a requested booking", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/accept`,
      ctx.techA.token
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.booking.status, "accepted")
    assert.ok(body.booking.acceptedAt, "acceptedAt must be recorded")

    const mine = await api("GET", "/api/bookings/technician", ctx.techA.token)
    assert.equal(mine.body.bookings[0].status, "accepted")
  })

  it("refuses a second decision once the booking is accepted", async () => {
    const reject = await api(
      "PATCH",
      `/api/bookings/${bookingId}/reject`,
      ctx.techA.token
    )
    assert.equal(reject.status, 409)

    const acceptAgain = await api(
      "PATCH",
      `/api/bookings/${bookingId}/accept`,
      ctx.techA.token
    )
    assert.equal(acceptAgain.status, 409)

    const mine = await api("GET", "/api/bookings/technician", ctx.techA.token)
    assert.equal(mine.body.bookings[0].status, "accepted")
  })

  it("lets the assigned technician reject a fresh requested booking", async () => {
    // The accepted booking still counts as active for the customer, so it is
    // cleared before the same service is booked again for the reject path.
    await ctx.db
      .collection("bookings")
      .deleteOne({ _id: new ObjectId(bookingId) })

    const secondId = await createBooking()

    const { status, body } = await api(
      "PATCH",
      `/api/bookings/${secondId}/reject`,
      ctx.techA.token
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.booking.status, "rejected")
    assert.ok(body.booking.rejectedAt, "rejectedAt must be recorded")

    const accept = await api(
      "PATCH",
      `/api/bookings/${secondId}/accept`,
      ctx.techA.token
    )
    assert.equal(accept.status, 409)
  })

  it("rejects start work without a token", async () => {
    const { status } = await api("PATCH", `/api/bookings/${bookingId}/start`)
    assert.equal(status, 401)
  })

  it("rejects start work with an invalid booking id", async () => {
    const { status } = await api(
      "PATCH",
      "/api/bookings/not-an-object-id/start",
      ctx.techA.token
    )
    assert.equal(status, 400)
  })

  it("rejects start work from a customer account", async () => {
    const { status } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/start`,
      ctx.customer.token
    )
    assert.equal(status, 403)

    const still = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.notEqual(still.body.bookings[0].status, "in-progress")
  })

  it("rejects start work from a different technician with 404", async () => {
    const { status } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/start`,
      ctx.techB.token
    )
    assert.equal(status, 404)

    const still = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.notEqual(still.body.bookings[0].status, "in-progress")
  })

  it("refuses to start a booking that is not accepted yet", async () => {
    await ctx.db
      .collection("bookings")
      .deleteOne({ _id: new ObjectId(bookingId) })

    const freshId = await createBooking()

    const { status } = await api(
      "PATCH",
      `/api/bookings/${freshId}/start`,
      ctx.techA.token
    )
    assert.equal(status, 409)

    const still = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.equal(still.body.bookings[0].status, "requested")
  })

  it("lets the assigned technician start an accepted booking", async () => {
    const accept = await api(
      "PATCH",
      `/api/bookings/${bookingId}/accept`,
      ctx.techA.token
    )
    assert.equal(accept.status, 200)

    const { status, body } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/start`,
      ctx.techA.token
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.booking.status, "in-progress")
    assert.ok(body.booking.startedAt, "startedAt must be recorded")
    assert.ok(body.booking.acceptedAt, "acceptedAt must be kept")

    const mine = await api("GET", "/api/bookings/technician", ctx.techA.token)
    assert.equal(mine.body.bookings[0].status, "in-progress")
    assert.ok(mine.body.bookings[0].startedAt)
  })

  it("refuses a second start once the work is in progress", async () => {
    const repeat = await api(
      "PATCH",
      `/api/bookings/${bookingId}/start`,
      ctx.techA.token
    )
    assert.equal(repeat.status, 409)

    const mine = await api("GET", "/api/bookings/technician", ctx.techA.token)
    assert.equal(mine.body.bookings[0].status, "in-progress")

    const accept = await api(
      "PATCH",
      `/api/bookings/${bookingId}/accept`,
      ctx.techA.token
    )
    assert.equal(accept.status, 409)
  })

  it("rejects complete without a token", async () => {
    const { status } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/complete`,
      undefined,
      { finalAmount: 79.5 }
    )
    assert.equal(status, 401)
  })

  it("rejects complete from a customer account", async () => {
    const { status } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/complete`,
      ctx.customer.token,
      { finalAmount: 79.5 }
    )
    assert.equal(status, 403)

    const still = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.equal(still.body.bookings[0].status, "in-progress")
  })

  it("rejects complete with an invalid booking id", async () => {
    const { status } = await api(
      "PATCH",
      "/api/bookings/not-an-object-id/complete",
      ctx.techA.token,
      { finalAmount: 79.5 }
    )
    assert.equal(status, 400)
  })

  it("rejects complete from a different technician with 404", async () => {
    const { status } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/complete`,
      ctx.techB.token,
      { finalAmount: 79.5 }
    )
    assert.equal(status, 404)

    const still = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.equal(still.body.bookings[0].status, "in-progress")
  })

  it("rejects a missing or non-positive final amount with 400", async () => {
    const payloads = [
      undefined,
      {},
      { finalAmount: undefined },
      { finalAmount: 0 },
      { finalAmount: -12.5 },
      { finalAmount: "free" },
    ]

    for (const payload of payloads) {
      const { status } = await api(
        "PATCH",
        `/api/bookings/${bookingId}/complete`,
        ctx.techA.token,
        payload
      )
      assert.equal(
        status,
        400,
        `payload ${JSON.stringify(payload)} must be rejected`
      )
    }

    const still = await api("GET", "/api/bookings/technician", ctx.techA.token)
    assert.equal(still.body.bookings[0].status, "in-progress")
    assert.equal(still.body.bookings[0].finalAmount, null)
  })

  it("refuses to complete a booking that is not in progress", async () => {
    await ctx.db
      .collection("bookings")
      .deleteOne({ _id: new ObjectId(bookingId) })

    const freshId = await createBooking()

    const { status } = await api(
      "PATCH",
      `/api/bookings/${freshId}/complete`,
      ctx.techA.token,
      { finalAmount: 79.5 }
    )
    assert.equal(status, 409)

    const still = await api(
      "GET",
      "/api/bookings/technician",
      ctx.techA.token
    )
    assert.equal(still.body.bookings[0].status, "requested")

    // Bring the fresh booking into the only state that can be completed.
    const accept = await api(
      "PATCH",
      `/api/bookings/${freshId}/accept`,
      ctx.techA.token
    )
    assert.equal(accept.status, 200)

    const start = await api(
      "PATCH",
      `/api/bookings/${freshId}/start`,
      ctx.techA.token
    )
    assert.equal(start.status, 200)
  })

  it("lets the assigned technician complete an in-progress booking", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/bookings/${bookingId}/complete`,
      ctx.techA.token,
      { finalAmount: 79.5 }
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.booking.status, "completed")
    assert.equal(body.booking.finalAmount, 79.5)
    assert.ok(body.booking.completedAt, "completedAt must be recorded")
    assert.ok(body.booking.startedAt, "startedAt must be kept")
    assert.ok(body.booking.acceptedAt, "acceptedAt must be kept")

    const mine = await api("GET", "/api/bookings/technician", ctx.techA.token)
    assert.equal(mine.body.bookings[0].status, "completed")
    assert.equal(mine.body.bookings[0].finalAmount, 79.5)
    assert.ok(mine.body.bookings[0].completedAt)
  })

  it("refuses a second completion once the booking is completed", async () => {
    const repeat = await api(
      "PATCH",
      `/api/bookings/${bookingId}/complete`,
      ctx.techA.token,
      { finalAmount: 120 }
    )
    assert.equal(repeat.status, 409)

    const mine = await api("GET", "/api/bookings/technician", ctx.techA.token)
    assert.equal(mine.body.bookings[0].status, "completed")
    assert.equal(mine.body.bookings[0].finalAmount, 79.5)
  })
})

// Admin dashboard overview statistics (GET /api/admin/stats).
//
// This block runs last: every earlier test is finished, so techB can be
// repurposed as the admin account without a fourth sign-up (which would trip
// better-auth's sign-up rate limit). The mutated user is removed by the
// suite-wide cleanup anyway.
describe("Admin dashboard statistics", () => {
  const SEEDED_CUSTOMER = `admin-stats-${stamp}@example.com`
  let admin = null

  // Bookings that mirror real payment outcomes: two successful payments, one
  // unpaid, one failed and one "paid" without a usable amount.
  const SEEDED_BOOKINGS = [
    { status: "completed", paymentStatus: "paid", finalAmount: 120.5 },
    { status: "completed", paymentStatus: "paid", finalAmount: 79.5 },
    { status: "completed", paymentStatus: "paid", finalAmount: null },
    { status: "completed", paymentStatus: "unpaid", finalAmount: 200 },
    { status: "requested", paymentStatus: "failed", finalAmount: 999 },
  ]

  before(async () => {
    await ctx.db
      .collection("user")
      .updateOne({ email: TECH_B.email }, { $set: { role: "admin" } })

    const token = await getJwt(ctx.techB.cookie)
    admin = { token, claims: decodeJwtPayload(token) }
    assert.equal(admin.claims.role, "admin")
  })

  after(async () => {
    if (!ctx.db) return
    await ctx.db
      .collection("bookings")
      .deleteMany({ customerEmail: SEEDED_CUSTOMER })
  })

  // Expected values are read from the database at assertion time, so the
  // comparison holds no matter what else the shared database contains.
  async function expectedStats() {
    const paidBookings = await ctx.db
      .collection("bookings")
      .find({ paymentStatus: "paid" })
      .project({ finalAmount: 1 })
      .toArray()

    return {
      totalUsers: await ctx.db.collection("user").countDocuments(),
      totalTechnicians: await ctx.db
        .collection("user")
        .countDocuments({ role: "technician" }),
      pendingServices: await ctx.db
        .collection("services")
        .countDocuments({ approvalStatus: "pending" }),
      totalBookings: await ctx.db.collection("bookings").countDocuments(),
      completedBookings: await ctx.db
        .collection("bookings")
        .countDocuments({ status: "completed" }),
      totalRevenue: paidBookings.reduce(
        (sum, booking) =>
          typeof booking.finalAmount === "number" &&
          Number.isFinite(booking.finalAmount)
            ? sum + booking.finalAmount
            : sum,
        0
      ),
    }
  }

  it("rejects GET /api/admin/stats without a token", async () => {
    const { status, body } = await api("GET", "/api/admin/stats")
    assert.equal(status, 401)
    assert.equal(body.success, undefined)
  })

  it("rejects GET /api/admin/stats for a customer account", async () => {
    const { status } = await api("GET", "/api/admin/stats", ctx.customer.token)
    assert.equal(status, 403)
  })

  it("rejects GET /api/admin/stats for a technician account", async () => {
    const { status } = await api("GET", "/api/admin/stats", ctx.techA.token)
    assert.equal(status, 403)
  })

  it("returns statistics computed from the live collections", async () => {
    const { status, body } = await api("GET", "/api/admin/stats", admin.token)
    assert.equal(status, 200)
    assert.equal(body.success, true)

    const expected = await expectedStats()
    assert.deepEqual(body.stats, expected)

    for (const key of [
      "totalUsers",
      "totalTechnicians",
      "pendingServices",
      "totalBookings",
      "completedBookings",
    ]) {
      assert.ok(
        Number.isInteger(body.stats[key]) && body.stats[key] >= 0,
        `${key} must be a non-negative integer, got ${body.stats[key]}`
      )
    }
    assert.ok(
      Number.isFinite(body.stats.totalRevenue) && body.stats.totalRevenue >= 0,
      `totalRevenue must be a non-negative number, got ${body.stats.totalRevenue}`
    )
    assert.ok(body.stats.totalUsers >= 3)
    assert.ok(body.stats.totalTechnicians >= 1)
  })

  it("counts only successful payments as revenue", async () => {
    const baseline = await expectedStats()

    const insert = await ctx.db.collection("bookings").insertMany(
      SEEDED_BOOKINGS.map((booking) => ({
        ...booking,
        serviceId: null,
        serviceTitle: "Admin stats fixture",
        customerEmail: SEEDED_CUSTOMER,
        createdAt: new Date(),
      }))
    )
    assert.equal(insert.insertedCount, SEEDED_BOOKINGS.length)

    const { status, body } = await api("GET", "/api/admin/stats", admin.token)
    assert.equal(status, 200)

    const expected = await expectedStats()
    assert.deepEqual(body.stats, expected)

    // Baseline + 120.5 + 79.5 only: the unpaid (200), failed (999) and
    // amount-less bookings are excluded from the revenue total.
    assert.equal(body.stats.totalRevenue, baseline.totalRevenue + 200)
    assert.ok(body.stats.totalBookings >= SEEDED_BOOKINGS.length)
    assert.ok(body.stats.completedBookings >= 3)
  })

  it("keeps returning the same numbers on a second request", async () => {
    const first = await api("GET", "/api/admin/stats", admin.token)
    const second = await api("GET", "/api/admin/stats", admin.token)

    assert.equal(first.status, 200)
    assert.equal(second.status, 200)
    assert.deepEqual(second.body.stats, first.body.stats)
  })
})

// Admin user management (GET /api/admin/users + PATCH /api/admin/users/:id).
//
// Runs last: the statistics block has already promoted techB to admin, so
// its session drives the role switch without another sign-up. The role it
// grants is rolled back before the suite-wide cleanup removes the fixture.
describe("Admin user management", () => {
  let admin = null
  let adminId = null
  let customerId = null
  const ALLOWED_ROLES = ["customer", "technician", "admin"]

  before(async () => {
    const token = await getJwt(ctx.techB.cookie)
    admin = { token, claims: decodeJwtPayload(token) }
    assert.equal(admin.claims.role, "admin")

    const adminDoc = await ctx.db
      .collection("user")
      .findOne({ email: TECH_B.email })
    const customerDoc = await ctx.db
      .collection("user")
      .findOne({ email: CUSTOMER.email })
    assert.ok(adminDoc, "the admin fixture account must exist")
    assert.ok(customerDoc, "the customer fixture account must exist")

    adminId = String(adminDoc._id)
    customerId = String(customerDoc._id)
  })

  it("rejects GET /api/admin/users without a token", async () => {
    const { status, body } = await api("GET", "/api/admin/users")
    assert.equal(status, 401)
    assert.equal(body.success, undefined)
  })

  it("rejects GET /api/admin/users for a customer account", async () => {
    const { status } = await api("GET", "/api/admin/users", ctx.customer.token)
    assert.equal(status, 403)
  })

  it("rejects GET /api/admin/users for a technician account", async () => {
    const { status } = await api("GET", "/api/admin/users", ctx.techA.token)
    assert.equal(status, 403)
  })

  it("lists every registered account with only allowed roles", async () => {
    const { status, body } = await api("GET", "/api/admin/users", admin.token)
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.count, body.users.length)
    assert.ok(body.count >= 3)

    const emails = new Set(body.users.map((user) => user.email))
    for (const account of [TECH_A, TECH_B, CUSTOMER]) {
      assert.ok(emails.has(account.email), `${account.email} must be listed`)
    }

    for (const user of body.users) {
      assert.equal(typeof user.id, "string")
      assert.ok(user.id.length > 0)
      assert.equal(typeof user.name, "string")
      assert.equal(typeof user.email, "string")
      assert.ok(
        ALLOWED_ROLES.includes(user.role),
        `unexpected role ${JSON.stringify(user.role)}`
      )
      // Credentials must never be part of the admin payload.
      assert.equal(user.password, undefined)
    }
  })

  it("rejects a PATCH with an invalid user id", async () => {
    const { status, body } = await api(
      "PATCH",
      "/api/admin/users/not-an-object-id",
      admin.token,
      { role: "admin" }
    )
    assert.equal(status, 400)
    assert.equal(body.success, false)
  })

  it("rejects a PATCH with a role outside the allowed set", async () => {
    const payloads = [
      {},
      { role: "superadmin" },
      { role: "" },
      { role: 123 },
      { role: null },
      { role: ["admin"] },
    ]

    for (const payload of payloads) {
      const { status } = await api(
        "PATCH",
        `/api/admin/users/${customerId}`,
        admin.token,
        payload
      )
      assert.equal(
        status,
        400,
        `payload ${JSON.stringify(payload)} must be rejected`
      )
    }
  })

  it("rejects a PATCH from a customer account", async () => {
    const { status } = await api(
      "PATCH",
      `/api/admin/users/${customerId}`,
      ctx.customer.token,
      { role: "technician" }
    )
    assert.equal(status, 403)
  })

  it("rejects a PATCH from a technician account", async () => {
    const { status } = await api(
      "PATCH",
      `/api/admin/users/${customerId}`,
      ctx.techA.token,
      { role: "technician" }
    )
    assert.equal(status, 403)
  })

  it("prevents an admin from changing their own role", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/admin/users/${adminId}`,
      admin.token,
      { role: "customer" }
    )
    assert.equal(status, 403)
    assert.equal(body.success, false)

    const stored = await ctx.db
      .collection("user")
      .findOne({ _id: new ObjectId(adminId) })
    assert.equal(stored.role, "admin")
  })

  it("returns 404 for an unknown user id", async () => {
    const { status } = await api(
      "PATCH",
      `/api/admin/users/${new ObjectId().toString()}`,
      admin.token,
      { role: "technician" }
    )
    assert.equal(status, 404)
  })

  it("updates another account's role and persists it", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/admin/users/${customerId}`,
      admin.token,
      { role: "technician" }
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.user.id, customerId)
    assert.equal(body.user.role, "technician")

    const stored = await ctx.db
      .collection("user")
      .findOne({ _id: new ObjectId(customerId) })
    assert.equal(stored.role, "technician")

    const list = await api("GET", "/api/admin/users", admin.token)
    const listed = list.body.users.find((user) => user.id === customerId)
    assert.ok(listed, "the updated account must still be listed")
    assert.equal(listed.role, "technician")
  })

  it("restores the account to its original role", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/admin/users/${customerId}`,
      admin.token,
      { role: "customer" }
    )
    assert.equal(status, 200)
    assert.equal(body.user.role, "customer")

    const stored = await ctx.db
      .collection("user")
      .findOne({ _id: new ObjectId(customerId) })
    assert.equal(stored.role, "customer")
  })
})

// Admin service review (GET /api/admin/services +
// PATCH /api/admin/services/:id/approval).
//
// Runs last: the earlier blocks have already promoted techB to admin, so its
// session drives the review queue without another sign-up. Every listing the
// block creates is removed by the suite-wide cleanup.
describe("Admin service review", () => {
  let admin = null
  let reviewServiceId = null
  let secondServiceId = null

  async function createListing(title) {
    const { status, body } = await api(
      "POST",
      "/api/services",
      ctx.techA.token,
      { ...NEW_SERVICE, title }
    )
    assert.equal(status, 201)
    return body.service._id
  }

  async function storedService(id) {
    return ctx.db
      .collection("services")
      .findOne({ _id: new ObjectId(id) })
  }

  before(async () => {
    const token = await getJwt(ctx.techB.cookie)
    admin = { token, claims: decodeJwtPayload(token) }
    assert.equal(admin.claims.role, "admin")

    reviewServiceId = await createListing("E2E Admin Review Screen")
    secondServiceId = await createListing("E2E Admin Reject Screen")
  })

  it("rejects GET /api/admin/services without a token", async () => {
    const { status, body } = await api("GET", "/api/admin/services")
    assert.equal(status, 401)
    assert.equal(body.success, undefined)
  })

  it("rejects GET /api/admin/services for a customer account", async () => {
    const { status } = await api(
      "GET",
      "/api/admin/services",
      ctx.customer.token
    )
    assert.equal(status, 403)
  })

  it("rejects GET /api/admin/services for a technician account", async () => {
    const { status } = await api("GET", "/api/admin/services", ctx.techA.token)
    assert.equal(status, 403)
  })

  it("lists every submission with its approval status and owner", async () => {
    const { status, body } = await api(
      "GET",
      "/api/admin/services",
      admin.token
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.count, body.services.length)
    assert.ok(body.count >= 2)

    const listed = body.services.find(
      (service) => service._id === reviewServiceId
    )
    assert.ok(listed, "the pending fixture must be in the review queue")
    assert.equal(listed.approvalStatus, "pending")
    assert.equal(listed.isAvailable, true)
    assert.equal(listed.technicianEmail, TECH_A.email)
    assert.equal(listed.technicianName, TECH_A.name)
    assert.equal(typeof listed.title, "string")
    assert.ok(listed.createdAt, "createdAt must be returned for the table")
  })

  it("rejects PATCH /api/admin/services/:id/approval without a token", async () => {
    const { status } = await api(
      "PATCH",
      `/api/admin/services/${reviewServiceId}/approval`,
      null,
      { action: "approve" }
    )
    assert.equal(status, 401)
  })

  it("rejects an approval decision from a customer account", async () => {
    const { status } = await api(
      "PATCH",
      `/api/admin/services/${reviewServiceId}/approval`,
      ctx.customer.token,
      { action: "approve" }
    )
    assert.equal(status, 403)

    const stored = await storedService(reviewServiceId)
    assert.equal(stored.approvalStatus, "pending")
  })

  it("rejects an approval decision from the owning technician", async () => {
    const { status } = await api(
      "PATCH",
      `/api/admin/services/${reviewServiceId}/approval`,
      ctx.techA.token,
      { action: "approve" }
    )
    assert.equal(status, 403)

    const stored = await storedService(reviewServiceId)
    assert.equal(stored.approvalStatus, "pending")
  })

  it("rejects an approval decision with an invalid service id", async () => {
    const { status, body } = await api(
      "PATCH",
      "/api/admin/services/not-an-object-id/approval",
      admin.token,
      { action: "approve" }
    )
    assert.equal(status, 400)
    assert.equal(body.success, false)
  })

  it("rejects an approval decision with an unsupported action", async () => {
    const payloads = [
      undefined,
      {},
      { action: "" },
      { action: "APPROVE" },
      { action: "publish" },
      { action: 123 },
      { action: null },
      { action: ["approve"] },
    ]

    for (const payload of payloads) {
      const { status, body } = await api(
        "PATCH",
        `/api/admin/services/${reviewServiceId}/approval`,
        admin.token,
        payload
      )
      assert.equal(
        status,
        400,
        `payload ${JSON.stringify(payload)} must be rejected`
      )
      assert.equal(body.success, false)
    }

    const stored = await storedService(reviewServiceId)
    assert.equal(stored.approvalStatus, "pending")
  })

  it("returns 404 for an unknown service id", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/admin/services/${new ObjectId().toString()}/approval`,
      admin.token,
      { action: "reject" }
    )
    assert.equal(status, 404)
    assert.equal(body.success, false)
  })

  it("approves a pending service and publishes it", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/admin/services/${reviewServiceId}/approval`,
      admin.token,
      { action: "approve" }
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.service._id, reviewServiceId)
    assert.equal(body.service.approvalStatus, "approved")
    assert.equal(body.service.isAvailable, true)

    // Ownership is never rewritten by the review decision.
    assert.equal(body.service.technicianEmail, TECH_A.email)
    assert.equal(body.service.title, "E2E Admin Review Screen")

    const stored = await storedService(reviewServiceId)
    assert.equal(stored.approvalStatus, "approved")
    assert.equal(stored.technicianEmail, TECH_A.email)

    const catalogue = await api("GET", "/api/services")
    assert.ok(
      (catalogue.body.services ?? []).some(
        (service) => service._id === reviewServiceId
      ),
      "an approved and available service must be publicly listed"
    )
  })

  it("rejects a pending service and keeps it out of the catalogue", async () => {
    const { status, body } = await api(
      "PATCH",
      `/api/admin/services/${secondServiceId}/approval`,
      admin.token,
      { action: "reject" }
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.service._id, secondServiceId)
    assert.equal(body.service.approvalStatus, "rejected")
    assert.equal(body.service.technicianEmail, TECH_A.email)

    const stored = await storedService(secondServiceId)
    assert.equal(stored.approvalStatus, "rejected")

    const catalogue = await api("GET", "/api/services")
    assert.ok(
      !(catalogue.body.services ?? []).some(
        (service) => service._id === secondServiceId
      ),
      "a rejected service must never reach the public catalogue"
    )

    // The rejected listing stays in the admin queue for later re-review.
    const queue = await api("GET", "/api/admin/services", admin.token)
    const listed = queue.body.services.find(
      (service) => service._id === secondServiceId
    )
    assert.ok(listed)
    assert.equal(listed.approvalStatus, "rejected")
  })

  it("lets an admin change an earlier decision", async () => {
    const flip = await api(
      "PATCH",
      `/api/admin/services/${secondServiceId}/approval`,
      admin.token,
      { action: "approve" }
    )
    assert.equal(flip.status, 200)
    assert.equal(flip.body.service.approvalStatus, "approved")

    const catalogue = await api("GET", "/api/services")
    assert.ok(
      (catalogue.body.services ?? []).some(
        (service) => service._id === secondServiceId
      ),
      "re-approving must publish the listing again"
    )

    const undo = await api(
      "PATCH",
      `/api/admin/services/${reviewServiceId}/approval`,
      admin.token,
      { action: "reject" }
    )
    assert.equal(undo.status, 200)
    assert.equal(undo.body.service.approvalStatus, "rejected")

    const after = await api("GET", "/api/services")
    assert.ok(
      !(after.body.services ?? []).some(
        (service) => service._id === reviewServiceId
      ),
      "a re-rejected service must leave the public catalogue"
    )
  })
})

// Admin all bookings (GET /api/admin/bookings).
//
// Runs last: the earlier admin blocks have already promoted techB to admin,
// so its session drives the read-only Manage Bookings list. The fixtures are
// removed by this block's own cleanup.
describe("Admin all bookings", () => {
  const SEEDED_CUSTOMER = `admin-bookings-${stamp}@example.com`
  const SEEDED_TECHNICIAN = `admin-bookings-tech-${stamp}@example.com`
  const SEEDED_PASSWORD = "SuperSecret123!"
  let admin = null
  let seededIds = []

  // Distinct creation times so the newest-first ordering is observable.
  const SEEDED_BOOKINGS = [
    { status: "requested", paymentStatus: "unpaid", finalAmount: null, daysAgo: 9 },
    { status: "completed", paymentStatus: "paid", finalAmount: 140.5, daysAgo: 4 },
    { status: "cancelled", paymentStatus: "failed", finalAmount: null, daysAgo: 2 },
    { status: "in-progress", paymentStatus: "unpaid", finalAmount: null, daysAgo: 1 },
  ]

  function daysAgoDate(days) {
    const date = new Date()
    date.setDate(date.getDate() - days)
    return date
  }

  function bookingDoc(spec) {
    return {
      serviceId: null,
      serviceTitle: "Admin Bookings Fixture Screen",
      serviceImage: TINY_IMAGE,
      category: "smartphone",
      basePrice: 49.5,
      technicianName: "Fixture Technician",
      technicianEmail: SEEDED_TECHNICIAN,
      customerName: "Fixture Customer",
      customerEmail: SEEDED_CUSTOMER,
      customerPhone: "01700000000",
      address: "1 Admin Road, Downtown",
      preferredDate: plusDaysIso(3),
      problemDescription:
        "Fixture booking created for the admin all bookings suite.",
      status: spec.status,
      finalAmount: spec.finalAmount,
      paymentStatus: spec.paymentStatus,
      createdAt: daysAgoDate(spec.daysAgo),
    }
  }

  before(async () => {
    const token = await getJwt(ctx.techB.cookie)
    admin = { token, claims: decodeJwtPayload(token) }
    assert.equal(admin.claims.role, "admin")

    const docs = SEEDED_BOOKINGS.map((spec, index) =>
      // One fixture carries a credential field that must never be echoed.
      index === 0 ? { ...bookingDoc(spec), password: SEEDED_PASSWORD } : bookingDoc(spec)
    )

    const insert = await ctx.db.collection("bookings").insertMany(docs)
    seededIds = Object.values(insert.insertedIds).map((id) => String(id))
    assert.equal(seededIds.length, SEEDED_BOOKINGS.length)
  })

  after(async () => {
    if (!ctx.db) return
    await ctx.db
      .collection("bookings")
      .deleteMany({ customerEmail: SEEDED_CUSTOMER })
  })

  it("rejects GET /api/admin/bookings without a token", async () => {
    const { status, body } = await api("GET", "/api/admin/bookings")
    assert.equal(status, 401)
    assert.equal(body.success, undefined)
  })

  it("rejects GET /api/admin/bookings for a customer account", async () => {
    const { status } = await api(
      "GET",
      "/api/admin/bookings",
      ctx.customer.token
    )
    assert.equal(status, 403)
  })

  it("rejects GET /api/admin/bookings for a technician account", async () => {
    const { status } = await api("GET", "/api/admin/bookings", ctx.techA.token)
    assert.equal(status, 403)
  })

  it("lists every booking newest first with the table's fields", async () => {
    const { status, body } = await api("GET", "/api/admin/bookings", admin.token)
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.equal(body.count, body.bookings.length)
    assert.ok(body.count >= SEEDED_BOOKINGS.length)

    const dated = body.bookings.filter((booking) => booking.createdAt)
    for (let i = 0; i < dated.length; i += 1) {
      const timestamp = Date.parse(dated[i].createdAt)
      assert.ok(
        Number.isFinite(timestamp),
        `createdAt must be a parseable date, got ${dated[i].createdAt}`
      )
      if (i > 0) {
        assert.ok(
          Date.parse(dated[i - 1].createdAt) >= timestamp,
          "bookings must be returned newest first"
        )
      }
    }

    for (const [index, id] of seededIds.entries()) {
      const listed = body.bookings.find((booking) => booking._id === id)
      assert.ok(listed, `booking ${id} must be listed for the admin`)

      const spec = SEEDED_BOOKINGS[index]
      assert.equal(listed.serviceTitle, "Admin Bookings Fixture Screen")
      assert.equal(listed.category, "smartphone")
      assert.equal(listed.customerName, "Fixture Customer")
      assert.equal(listed.customerEmail, SEEDED_CUSTOMER)
      assert.equal(listed.technicianName, "Fixture Technician")
      assert.equal(listed.technicianEmail, SEEDED_TECHNICIAN)
      assert.equal(typeof listed.basePrice, "number")
      assert.equal(typeof listed.preferredDate, "string")
      assert.equal(listed.status, spec.status)
      assert.equal(listed.paymentStatus, spec.paymentStatus)
      assert.equal(listed.finalAmount, spec.finalAmount)
      assert.ok(Number.isFinite(Date.parse(listed.createdAt)))
    }
  })

  it("never exposes credential fields on a booking payload", async () => {
    const { status, body } = await api("GET", "/api/admin/bookings", admin.token)
    assert.equal(status, 200)

    for (const booking of body.bookings) {
      assert.equal(booking.password, undefined)
      assert.equal(booking.passwordHash, undefined)
      assert.equal(booking.token, undefined)
    }

    const poisoned = body.bookings.find(
      (booking) => booking._id === seededIds[0]
    )
    assert.ok(poisoned)
    assert.notEqual(poisoned.password, SEEDED_PASSWORD)
  })

  it("supports the optional status filter", async () => {
    const { status, body } = await api(
      "GET",
      "/api/admin/bookings?status=completed",
      admin.token
    )
    assert.equal(status, 200)
    assert.equal(body.success, true)
    assert.ok(body.count > 0)
    assert.ok(body.bookings.every((booking) => booking.status === "completed"))

    const expected = await ctx.db
      .collection("bookings")
      .countDocuments({ status: "completed" })
    assert.equal(body.count, expected)

    const seededCompleted = SEEDED_BOOKINGS.find(
      (spec) => spec.status === "completed"
    )
    assert.ok(seededCompleted)
    assert.ok(
      body.bookings.some(
        (booking) =>
          booking.customerEmail === SEEDED_CUSTOMER &&
          booking.finalAmount === seededCompleted.finalAmount
      ),
      "the seeded completed booking must match the filter"
    )
  })

  it("rejects an unknown status filter", async () => {
    const { status, body } = await api(
      "GET",
      "/api/admin/bookings?status=archived",
      admin.token
    )
    assert.equal(status, 400)
    assert.equal(body.success, false)
  })

  it("keeps the list read-only across repeated requests", async () => {
    const beforeDoc = await ctx.db
      .collection("bookings")
      .findOne({ _id: new ObjectId(seededIds[1]) })

    const first = await api("GET", "/api/admin/bookings", admin.token)
    const second = await api("GET", "/api/admin/bookings", admin.token)

    assert.equal(first.status, 200)
    assert.equal(second.status, 200)
    assert.deepEqual(second.body.bookings, first.body.bookings)

    const afterDoc = await ctx.db
      .collection("bookings")
      .findOne({ _id: new ObjectId(seededIds[1]) })
    assert.equal(afterDoc.status, beforeDoc.status)
    assert.equal(afterDoc.paymentStatus, beforeDoc.paymentStatus)
    assert.equal(afterDoc.finalAmount, beforeDoc.finalAmount)
  })
})

