
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Missing MONGO_URI environment variable");
}

const client = new MongoClient(uri, {
  maxPoolSize: 10,
});

const clientPromise = client.connect();

const db = (await clientPromise).db("fixmate");


export const auth = betterAuth({
  // baseURL: process.env.BETTER_AUTH_URL,
  // secret: process.env.BETTER_AUTH_SECRET,
  // plugins: [jwt()],

  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
      },
      area: {
        type: "string",
        required: false,
      },
      bio: {
        type: "string",
        required: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = user.role || "customer";

          if (!["customer", "technician"].includes(role)) {
            throw new APIError("BAD_REQUEST", {
              message: "Invalid signup role",
            });
          }

          return {
            data: {
              ...user,
              role,
            },
          };
        },
      },
      update: {
        before: async (data) => {
          if (data.role !== undefined) {
            throw new APIError("FORBIDDEN", {
              message: "Role cannot be changed.",
            });
          }
        },
      },
    },
  },
});
