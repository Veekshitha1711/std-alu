const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./src/models/User");

dotenv.config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // Create admin user (will update if exists, create if not)
    const adminEmail = "admin@stdalu.com";
    const adminPassword = "Admin123!";

    // Check if this specific admin email exists
    let admin = await User.findOne({ email: adminEmail });
    
    if (admin) {
      // Update existing admin
      admin.password = adminPassword;
      admin.role = "admin";
      admin.isApproved = true;
      await admin.save();
      console.log("\n✅ Admin user updated successfully!");
    } else {
      // Create new admin
      admin = await User.create({
        email: adminEmail,
        password: adminPassword,
        role: "admin",
        isApproved: true,
      });
      console.log("\n✅ Admin user created successfully!");
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\nYou can now login with these credentials.");
    console.log("After logging in, you'll see the Admin button in the header.\n");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

createAdmin();
