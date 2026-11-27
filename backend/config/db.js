import mongoose from 'mongoose'

export default async function connectDatabase() {
  const uri = process.env.MONGO_URI

  if (!uri) {
    throw new Error('MONGO_URI is required to connect to MongoDB')
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
  console.log('Connected to MongoDB')
}
