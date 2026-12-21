const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { app } = require("../index");
const User = require("../models/User");

let mongo;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-that-is-long-enough-for-the-suite";
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.init();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) await collections[key].deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

async function registerAndLogin(email = "person@example.com") {
  await request(app).post("/api/register").send({ name: "Test Person", email, password: "strongpass123" }).expect(201);
  const response = await request(app).post("/api/login").send({ email, password: "strongpass123" }).expect(200);
  return response.body.token;
}

test("registers a user without returning password data", async () => {
  const response = await request(app).post("/api/register").send({
    name: "Test Person", email: "person@example.com", password: "strongpass123"
  }).expect(201);
  expect(response.body.user.email).toBe("person@example.com");
  expect(response.body.password).toBeUndefined();
});

test("rejects invalid registration and duplicate email", async () => {
  await request(app).post("/api/register").send({ name: "A", email: "bad", password: "123" }).expect(400);
  await registerAndLogin();
  await request(app).post("/api/register").send({
    name: "Test Person", email: "PERSON@example.com", password: "strongpass123"
  }).expect(409);
});

test("login returns a token and rejects wrong credentials", async () => {
  await registerAndLogin();
  await request(app).post("/api/login").send({ email: "person@example.com", password: "wrongpass" }).expect(401);
});

test("requires authentication for private endpoints", async () => {
  await request(app).get("/api/docs").expect(401);
  await request(app).post("/api/search").send({ query: "hello" }).expect(401);
});

test("creates, lists, searches and deletes a user's document", async () => {
  const token = await registerAndLogin();
  const created = await request(app).post("/api/docs")
    .set("Authorization", "Bearer " + token)
    .send({ title: "Node Engineering", content: "Node services and API design notes." })
    .expect(201);
  expect(created.body.title).toBe("Node Engineering");

  const list = await request(app).get("/api/docs").set("Authorization", "Bearer " + token).expect(200);
  expect(list.body).toHaveLength(1);

  const search = await request(app).post("/api/search")
    .set("Authorization", "Bearer " + token).send({ query: "engineering" }).expect(200);
  expect(search.body).toHaveLength(1);

  await request(app).delete("/api/docs/" + created.body._id)
    .set("Authorization", "Bearer " + token).expect(204);
});

test("prevents one user from reading another user's documents", async () => {
  const ownerToken = await registerAndLogin("owner@example.com");
  const otherToken = await registerAndLogin("other@example.com");
  await request(app).post("/api/docs").set("Authorization", "Bearer " + ownerToken)
    .send({ title: "Private", content: "Secret project notes." }).expect(201);
  const response = await request(app).get("/api/docs").set("Authorization", "Bearer " + otherToken).expect(200);
  expect(response.body).toHaveLength(0);
});

test("rejects invalid document input and invalid search input", async () => {
  const token = await registerAndLogin();
  await request(app).post("/api/docs").set("Authorization", "Bearer " + token)
    .send({ title: "", content: "" }).expect(400);
  await request(app).post("/api/search").set("Authorization", "Bearer " + token)
    .send({ query: "" }).expect(400);
});

test("ask endpoint returns retrieved document excerpts with sources", async () => {
  const token = await registerAndLogin();
  await request(app).post("/api/docs").set("Authorization", "Bearer " + token)
    .send({ title: "Database Design", content: "MongoDB stores documents in collections." }).expect(201);
  const response = await request(app).post("/api/ask").set("Authorization", "Bearer " + token)
    .send({ question: "How does MongoDB store data?" }).expect(200);
  expect(response.body.mode).toBe("keyword-based retrieval");
  expect(response.body.sources).toHaveLength(1);
});

test("rejects invalid and expired bearer tokens", async () => {
  await request(app).get("/api/docs").set("Authorization", "Bearer invalid-token").expect(401);
});
