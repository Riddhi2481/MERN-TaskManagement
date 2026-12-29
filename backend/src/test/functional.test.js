process.env.JWT_SECRET = "functional-test-secret";
process.env.NODE_ENV = "test";

const { Writable } = require("stream");

jest.mock("../config/cloudinary", () => ({
  uploader: {
    upload_stream: jest.fn((options, callback) =>
      new Writable({
        write(chunk, encoding, done) {
          done();
        },
        final(done) {
          callback(null, {
            secure_url: "https://example.test/attachment.pdf",
            public_id: "test/attachment",
            resource_type: "image",
          });
          done();
        },
      })
    ),
    destroy: jest.fn().mockResolvedValue({ result: "ok" }),
  },
}));

const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../app");
const User = require("../models/user");
const Project = require("../models/Project");
const Task = require("../models/Task");
const Comment = require("../models/Comment");
const Notification = require("../models/Notification");
const generateToken = require("../utils/generateToken");

jest.setTimeout(120000);

let mongoServer;

const createUser = async ({
  name,
  email,
  password = "password123",
  role = "member",
}) => {
  const hashedPassword = await bcrypt.hash(password, 10);

  return User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });
};

const authHeader = (user) => ({
  Authorization: `Bearer ${generateToken(user._id.toString())}`,
});

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Task.deleteMany({}),
    Comment.deleteMany({}),
    Notification.deleteMany({}),
  ]);
});

describe("TeamFlow functional API tests", () => {
  test("registers and authenticates a user", async () => {
    const registered = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test User",
        email: "user@example.test",
        password: "password123",
      });

    expect(registered.status).toBe(201);
    expect(registered.body.token).toBeTruthy();
    expect(registered.body.user.role).toBe("member");

    const login = await request(app)
      .post("/api/auth/login")
      .send({
        email: "user@example.test",
        password: "password123",
      });

    expect(login.status).toBe(200);
    expect(login.body.token).toBeTruthy();

    const invalidLogin = await request(app)
      .post("/api/auth/login")
      .send({
        email: "user@example.test",
        password: "wrong-password",
      });

    expect(invalidLogin.status).toBe(401);
  });

  test("creates and retrieves projects with owner permissions", async () => {
    const owner = await createUser({
      name: "Owner",
      email: "owner@example.test",
    });
    const admin = await createUser({
      name: "Admin",
      email: "admin@example.test",
      role: "admin",
    });
    const otherMember = await createUser({
      name: "Other",
      email: "other@example.test",
    });

    const created = await request(app)
      .post("/api/projects")
      .set(authHeader(owner))
      .send({
        name: "Functional Project",
        description: "Isolated project",
        status: "active",
      });

    expect(created.status).toBe(201);

    const retrieved = await request(app)
      .get("/api/projects")
      .set(authHeader(owner));

    expect(retrieved.status).toBe(200);
    expect(retrieved.body.projects).toHaveLength(1);

    const forbidden = await request(app)
      .get(`/api/projects/${created.body.project._id}`)
      .set(authHeader(otherMember));

    expect(forbidden.status).toBe(403);

    const adminRetrieved = await request(app)
      .get(`/api/projects/${created.body.project._id}`)
      .set(authHeader(admin));

    expect(adminRetrieved.status).toBe(200);
  });

  test("creates, updates, changes status and deletes a task", async () => {
    const owner = await createUser({
      name: "Owner",
      email: "owner@example.test",
    });
    const assignee = await createUser({
      name: "Assignee",
      email: "assignee@example.test",
    });
    const project = await Project.create({
      name: "Task Project",
      description: "Task project",
      createdBy: owner._id,
    });

    const created = await request(app)
      .post("/api/tasks")
      .set(authHeader(owner))
      .send({
        title: "Functional task",
        description: "Task description",
        project: project._id.toString(),
        assignedTo: assignee._id.toString(),
        status: "todo",
        priority: "high",
      });

    expect(created.status).toBe(201);
    expect(created.body.task.priority).toBe("high");

    const assignment = await Notification.findOne({
      recipient: assignee._id,
      task: created.body.task._id,
      type: "assignment",
    });
    expect(assignment).toBeTruthy();

    const updated = await request(app)
      .put(`/api/tasks/${created.body.task._id}`)
      .set(authHeader(owner))
      .send({
        title: "Updated task",
        description: "Updated description",
        project: project._id.toString(),
        assignedTo: assignee._id.toString(),
        status: "review",
        priority: "low",
      });

    expect(updated.status).toBe(200);
    expect(updated.body.task.priority).toBe("low");
    expect(updated.body.task.status).toBe("review");

    const statusUpdate = await request(app)
      .patch(`/api/tasks/${created.body.task._id}/status`)
      .set(authHeader(owner))
      .send({ status: "done" });

    expect(statusUpdate.status).toBe(200);
    expect(statusUpdate.body.task.status).toBe("done");

    const statusNotification = await Notification.findOne({
      recipient: assignee._id,
      task: created.body.task._id,
      type: "status-change",
    });
    expect(statusNotification).toBeTruthy();

    const deleted = await request(app)
      .delete(`/api/tasks/${created.body.task._id}`)
      .set(authHeader(owner));

    expect(deleted.status).toBe(200);
  });

  test("validates task priority and invalid MongoDB IDs", async () => {
    const owner = await createUser({
      name: "Owner",
      email: "owner@example.test",
    });
    const project = await Project.create({
      name: "Validation Project",
      description: "Validation",
      createdBy: owner._id,
    });

    const invalidPriority = await request(app)
      .post("/api/tasks")
      .set(authHeader(owner))
      .send({
        title: "Invalid priority",
        project: project._id.toString(),
        priority: "urgent",
      });

    expect(invalidPriority.status).toBe(400);

    const invalidId = await request(app)
      .get("/api/tasks/not-a-mongo-id")
      .set(authHeader(owner));

    expect(invalidId.status).toBe(400);
  });

  test("adds, retrieves, edits and deletes comments", async () => {
    const owner = await createUser({
      name: "Owner",
      email: "owner@example.test",
    });
    const otherMember = await createUser({
      name: "Other",
      email: "other@example.test",
    });
    const project = await Project.create({
      name: "Comment Project",
      description: "Comments",
      createdBy: owner._id,
    });
    const task = await Task.create({
      title: "Comment task",
      project: project._id,
      createdBy: owner._id,
    });

    const emptyComment = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set(authHeader(owner))
      .send({ content: "   " });

    expect(emptyComment.status).toBe(400);

    const created = await request(app)
      .post(`/api/tasks/${task._id}/comments`)
      .set(authHeader(owner))
      .send({ content: "Initial comment" });

    expect(created.status).toBe(201);

    const fetched = await request(app)
      .get(`/api/tasks/${task._id}/comments`)
      .set(authHeader(owner));

    expect(fetched.status).toBe(200);
    expect(fetched.body.comments).toHaveLength(1);

    const updated = await request(app)
      .put(`/api/comments/${created.body.comment._id}`)
      .set(authHeader(owner))
      .send({ content: "Updated comment" });

    expect(updated.status).toBe(200);
    expect(updated.body.comment.content).toBe("Updated comment");

    const forbidden = await request(app)
      .delete(`/api/comments/${created.body.comment._id}`)
      .set(authHeader(otherMember));

    expect(forbidden.status).toBe(403);

    const deleted = await request(app)
      .delete(`/api/comments/${created.body.comment._id}`)
      .set(authHeader(owner));

    expect(deleted.status).toBe(200);
  });

  test("uploads, lists and removes task attachments", async () => {
    const owner = await createUser({
      name: "Owner",
      email: "owner@example.test",
    });
    const project = await Project.create({
      name: "Attachment Project",
      description: "Attachments",
      createdBy: owner._id,
    });
    const task = await Task.create({
      title: "Attachment task",
      project: project._id,
      createdBy: owner._id,
    });

    const uploaded = await request(app)
      .post(`/api/tasks/${task._id}/attachments`)
      .set(authHeader(owner))
      .attach("file", Buffer.from("test"), "test.pdf");

    expect(uploaded.status).toBe(201);
    expect(uploaded.body.attachment.project).toBe(project._id.toString());

    const persistedTask = await Task.findById(task._id);
    expect(persistedTask.attachments).toHaveLength(1);

    const removed = await request(app)
      .delete(
        `/api/tasks/${task._id}/attachments/${persistedTask.attachments[0]._id}`
      )
      .set(authHeader(owner));

    expect(removed.status).toBe(200);
  });

  test("returns notifications only to the recipient and supports read status", async () => {
    const recipient = await createUser({
      name: "Recipient",
      email: "recipient@example.test",
    });
    const otherMember = await createUser({
      name: "Other",
      email: "other@example.test",
    });
    const task = await Task.create({
      title: "Notification task",
      project: new mongoose.Types.ObjectId(),
      createdBy: recipient._id,
    });
    const notification = await Notification.create({
      recipient: recipient._id,
      sender: otherMember._id,
      task: task._id,
      type: "assignment",
      message: "Test assignment",
    });

    const recipientNotifications = await request(app)
      .get("/api/notifications")
      .set(authHeader(recipient));

    expect(recipientNotifications.status).toBe(200);
    expect(recipientNotifications.body.notifications).toHaveLength(1);

    const forbidden = await request(app)
      .patch(`/api/notifications/${notification._id}/read`)
      .set(authHeader(otherMember));

    expect(forbidden.status).toBe(404);

    const markedRead = await request(app)
      .patch(`/api/notifications/${notification._id}/read`)
      .set(authHeader(recipient));

    expect(markedRead.status).toBe(200);
    expect(markedRead.body.notification.isRead).toBe(true);
  });

  test("returns validation errors through the global error middleware", async () => {
    const owner = await createUser({
      name: "Owner",
      email: "owner@example.test",
    });

    const malformedJson = await request(app)
      .post("/api/projects")
      .set(authHeader(owner))
      .set("Content-Type", "application/json")
      .send('{"name":');

    expect(malformedJson.status).toBe(400);
    expect(malformedJson.body.success).toBe(false);
  });
});
