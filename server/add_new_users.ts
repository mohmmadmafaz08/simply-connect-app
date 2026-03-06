import "dotenv/config";
import { connectDB } from "./db.js";
import { UserModel } from "./models/User.js";
import { seedUsers } from "./seedData.js";

async function addUsers() {
    await connectDB();
    let added = 0;
    for (const user of seedUsers) {
        const exists = await UserModel.findOne({ email: user.email });
        if (!exists) {
            await UserModel.create(user);
            added++;
        }
    }
    console.log(`[Seed] Added ${added} new users to the database.`);
    process.exit(0);
}

addUsers().catch((err) => {
    console.error("[Seed] Error:", err);
    process.exit(1);
});
