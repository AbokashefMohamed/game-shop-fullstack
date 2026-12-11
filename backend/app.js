require("dotenv").config();
const { Storage } = require('@google-cloud/storage');
const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");

// Import the route files
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const gameRoutes = require("./routes/gameRoutes");
const orderRoutes = require("./routes/orderRoutes");
const messageRoutes = require('./routes/messageRoutes')
// Import the error handling
const { notFound, errorHandler } = require("./middlewares/error");

const app = express();

app.use(cors());

app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/message", messageRoutes);

// 404 error first, then the general error handler
app.use(notFound);
app.use(errorHandler);



// Set up Google Cloud Storage
const storage = new Storage({
  projectId: process.env.PROJECT_ID,
  credentials: {
    client_email: process.env.CLIENT_EMAIL,
    private_key: process.env.PRIVATE_KEY.replace(/\\n/g, '\n'),
  },
});



// Use PORT from the environment or 5000
const PORT = process.env.PORT || 5000;

// Connect to MongoDB with Mongoose
mongoose
  .connect(process.env.DATABASE_URL, {
    useNewUrlParser: true,       
    useUnifiedTopology: true,   
  })
  .then(() => console.log("MongoDb kopplad..."))
  .catch((err) => console.log(err)); // Log connection errors

// Start the Express server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
