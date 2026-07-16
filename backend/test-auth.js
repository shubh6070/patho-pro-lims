const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function testAuth() {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/pathopro_lims';
    await mongoose.connect(connStr);
    console.log("Connected to MongoDB.");

    // 1. User exists check
    const email = 'jaykantsonawane@gmail.com';
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`Stored User: None (User '${email}' not found)`);
      process.exit(1);
    }
    console.log(`Stored User: ${user.email}`);

    // 2. Password hash exists check
    const storedHash = user.password;
    console.log(`Stored Hash: ${storedHash}`);

    // 3. bcrypt.compare() check with current password
    // (Note: we reset it to 'NewPassword@123' in the previous step, let's verify if that works)
    let isMatch = await bcrypt.compare('NewPassword@123', storedHash);
    console.log(`bcrypt.compare result (with 'NewPassword@123'): ${isMatch}`);

    // 4. Password reset actually updates the password hash
    console.log("Resetting password to 'NewPassword@456'...");
    user.password = 'NewPassword@456';
    await user.save();

    const updatedUser = await User.findOne({ email });
    const newHash = updatedUser.password;
    console.log(`New Stored Hash: ${newHash}`);

    const isMatchNew = await bcrypt.compare('NewPassword@456', newHash);
    console.log(`bcrypt.compare result (with 'NewPassword@456'): ${isMatchNew}`);

    // 5. After reset password, login using the new password must succeed
    // Emulate authentication route matching logic
    const loginKey = email.trim().toLowerCase();
    const lookupUser = await User.findOne({
      $or: [
        { email: loginKey },
        { mobile: email.trim() },
        { username: email.trim() }
      ]
    });

    let authResult = "FAILED";
    if (lookupUser) {
      const match = await lookupUser.matchPassword('NewPassword@456');
      if (match && lookupUser.active) {
        authResult = "SUCCESSFUL";
      }
    }
    console.log(`Authentication result: ${authResult}`);

    process.exit(0);
  } catch (err) {
    console.error("Test failed with error:", err);
    process.exit(1);
  }
}

testAuth();
