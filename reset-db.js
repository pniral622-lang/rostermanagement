import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/roster_management';
const dbName = 'roster_management';

async function resetDatabase() {
    const client = new MongoClient(uri);
    try {
        console.log('Connecting to MongoDB...');
        await client.connect();
        console.log('Connected successfully.');

        const db = client.db(dbName);
        await db.dropDatabase();
        console.log(`Database '${dbName}' dropped successfully. All data (employees, shifts, notifications, history) has been reset.`);

        // Optional: Verify drop by listing collections (should be empty)
        const collections = await db.listCollections().toArray();
        console.log('Remaining collections:', collections.map(c => c.name)); // Should be []

    } catch (error) {
        console.error('Error resetting database:', error.message);
        if (error.code === 10179) {
            console.log('Note: Database may not exist—nothing to reset.');
        } else if (error.code === 8000) {
            console.log('Note: Authentication failed—check MONGODB_URI in .env.');
        }
    } finally {
        await client.close();
        console.log('Connection closed.');
    }
}

resetDatabase();