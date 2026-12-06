// Run: npm run seed   (needs MONGO_URI and SEED_PASSWORD in .env)
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Provider = require("./models/Provider");

(async () => {
  if (!process.env.SEED_PASSWORD) throw new Error("Set SEED_PASSWORD in .env first");
  await mongoose.connect(process.env.MONGO_URI);
  const password = await bcrypt.hash(process.env.SEED_PASSWORD, 10);

  const upsert = (email, data) =>
    User.findOneAndUpdate({ email }, { email, password, ...data }, { upsert: true, new: true, setDefaultsOnInsert: true });

  await upsert("admin@sahulat.test", { name: "Sahulat Admin", role: "admin" });
  await upsert("customer@sahulat.test", { name: "Demo Customer", role: "customer", walletBalance: 50000 });
  const p1 = await upsert("provider@sahulat.test", { name: "Demo Provider (Verified)", role: "provider" });
  const p2 = await upsert("pending@sahulat.test", { name: "Demo Provider (Pending)", role: "provider" });

  await Provider.findOneAndUpdate(
    { user: p1._id },
    { user: p1._id, category: "Plumber", areas: ["gulshan", "clifton"], baseRate: 2500, bio: "Seeded verified provider", status: "verified", documents: [] },
    { upsert: true }
  );
  await Provider.findOneAndUpdate(
    { user: p2._id },
    { user: p2._id, category: "Electrician", areas: ["gulshan"], baseRate: 2000, bio: "Seeded pending provider", status: "pending", documents: [] },
    { upsert: true }
  );

  console.log("Seeded: admin@, customer@, provider@, pending@ (all @sahulat.test) with your SEED_PASSWORD");
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
