const mongoose = require('mongoose');
const User = require('./models/User');

async function inspect() {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/pathopro_lims';
    await mongoose.connect(connStr);
    
    const user = await User.findOne({ email: "milind@diagnostics.com" });
    if (user) {
      console.log("Found user:", {
        _id: user._id,
        email: user.email,
        mobile: user.mobile,
        passwordLength: user.password.length,
        passwordHashStart: user.password.substring(0, 10),
        role: user.role
      });
      
      const bcrypt = require('bcryptjs');
      const isMatchDirect = await bcrypt.compare("Password@123", user.password);
      console.log("Direct bcrypt check with 'Password@123':", isMatchDirect);
      
      const isMatchInstance = await user.matchPassword("Password@123");
      console.log("Instance matchPassword check with 'Password@123':", isMatchInstance);
    } else {
      console.log("User not found!");
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

inspect();
