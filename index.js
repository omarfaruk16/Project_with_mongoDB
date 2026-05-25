require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection URI
const uri = process.env.MONGO_URI;

// Create a MongoClient
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
    connectTimeoutMS: 10000,
    serverSelectionTimeoutMS: 10000,
    ssl: true,
    tlsAllowInvalidCertificates: true,
});

let db;

// Connect to MongoDB
async function connectDB() {
    try {
        console.log("🔄 Attempting to connect to MongoDB...");
        await client.connect();
        console.log("✅ Client connected!");

        db = client.db("onespotsolution");
        console.log("✅ Database selected!");

        // Insert data
        const collection = db.collection("products");
        app.post('/products', async (req, res) => {
            try {
                const product = req.body;
                const result = await collection.insertOne(product);
                res.send({ message: "Product added successfully", id: result.insertedId });
            } catch (error) {
                console.error("❌ Error inserting product:", error.message);
                res.status(500).json({ error: "Failed to add product" });
            }
        });

        // update data
        app.patch('/products/:id', async (req, res) => {
            try {
                const id = req.params.id;
                const updateData = req.body;
                const result = await collection.updateOne(
                    { _id: new ObjectId(id) },
                    { $set: updateData }
                );
                if (result.matchedCount === 1) {
                    res.send({ message: "Product updated successfully" });
                } else {
                    res.status(404).json({ error: "Product not found" });
                }
            } catch (error) {
                console.error("❌ Error updating product:", error.message);
                res.status(500).json({ error: "Failed to update product" });
            }
        });

        // delete data
        app.delete('/products/:id', async (req, res) => {
            try {
                const id = req.params.id;
                const result = await collection.deleteOne({
                    _id: new ObjectId(id)
                });
                if (result.deletedCount === 1) {
                    res.send({
                        message: "Product deleted successfully"
                    });
                } else {
                    res.status(404).json({
                        error: "Product not found"
                    });
                }
            } catch (error) {
                console.error("❌ Error deleting product:", error.message);
                res.status(500).json({
                    error: "Failed to delete product"
                });
           }
        });

        // get data
        app.get('/products', async (req, res) => {
            try {
                const products = await collection.find().toArray();
                res.send(products);
            } catch (error) {
                console.error("❌ Error fetching products:", error.message);
                res.status(500).json({ error: "Failed to fetch products" });
            }
        });


        await client.db("admin").command({ ping: 1 });
        console.log("✅ Pinged successfully! MongoDB is working!");
    } catch (error) {
        console.error("❌ MongoDB connection failed:", error.message);
        process.exit(1);
    }
}

// Routes
app.get('/', (req, res) => {
    res.send('Hello World!')
})

// Start server
async function startServer() {
    await connectDB();

    app.listen(port, () => {
        console.log(`📍 Server listening on port ${port}`)
    })
}

startServer().catch(console.error);

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down...');
    await client.close();
    process.exit(0);
});