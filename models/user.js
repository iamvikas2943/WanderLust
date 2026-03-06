const mongoose = require("mongoose");
const { Schema } = mongoose;
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
  },
});

userSchema.plugin(passportLocalMongoose);
// ye by default usernam password schema may add kr deta hai ,also salting wagera sub kr deta hai

module.exports = mongoose.model("User", userSchema);
