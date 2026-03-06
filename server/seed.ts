import "dotenv/config";
import { connectDB } from "./db.js";
import { UserModel } from "./models/User.js";
import { ProjectModel } from "./models/Project.js";
import { EventModel } from "./models/Event.js";
import { MicroTaskModel } from "./models/MicroTask.js";
import { seedUsers, seedProjects, seedEvents, seedTasks } from "./seedData.js";

async function seed() {
  await connectDB();

  const userCount = await UserModel.countDocuments();
  if (userCount > 0) {
    console.log("[Seed] Database already has data. Skipping seed.");
    process.exit(0);
    return;
  }

  const insertedUsers = await UserModel.insertMany(seedUsers);
  const userIds = insertedUsers.map((u) => u._id.toHexString());

  const projectsWithMembers = seedProjects.map((p, i) => {
    if (i === 0) return { ...p, members: [userIds[0], userIds[1]] };
    if (i === 1) return { ...p, members: [userIds[3]] };
    return { ...p, members: [] };
  });
  await ProjectModel.insertMany(projectsWithMembers);

  await EventModel.insertMany(seedEvents);
  await MicroTaskModel.insertMany(seedTasks);

  console.log("[Seed] Inserted users, projects, events, and tasks.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("[Seed] Error:", err);
  process.exit(1);
});
