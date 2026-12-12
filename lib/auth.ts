import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { jwt } from "better-auth/plugins"

// const client = new MongoClient(process.env.MONGO_DB_URL as string)
// const db = client.db("fixmate_db")

const uri = process.env.MONGO_DB_URL

if (!uri) {
  throw new Error("MONGO_DB_URL is not defined")
}

// Reuse MongoDB client across warm serverless invocations
declare global {
  var _mongoClient: MongoClient | undefined
}

const client =
  globalThis._mongoClient ??
  (globalThis._mongoClient = new MongoClient(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 10000,
  }))

const db = client.db("fixmate_db")

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,

  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["customer", "technician", "admin"],
        input: true,
        defaultValue: "customer",
      },
      phone: {
        type: "string", // Contact number
        required: true,
      },
      area: {
        type: "string", // City / area, e.g. "Mirpur, Dhaka"
        required: true,
      },
      bio: {
        type: "string", // Short bio: skills & experience (technicians)
        required: true,
      },
    },
  },

  plugins: [jwt()],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60,
    },
  },
})
