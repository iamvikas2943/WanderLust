const User = require("../models/user");

module.exports.renderSignupForm = (req, res) => {
  res.render("users/signup.ejs");
};

module.exports.signup = async (req, res) => {
  try {
    const { email, username, password } = req.body;
    let newUser = new User({ email, username });
    let registeredUser = await User.register(newUser, password);
    console.log(registeredUser);
    /*registered user-----> {
          _id: "65ab1234...",
          username: "john",
          email: "john@gmail.com",
          salt: "randomSaltValue",
          hash: "hashedPasswordValue",
          __v: 0
        } */
    //db may automatically save kara dega User ,register automatically check whether a user is unique or not ,it is asynchronous
    req.login(registeredUser, (err) => {
      // this is used for automatically login after register
      if (err) {
        return next(err);
      }
      req.flash("success", "Welcome to WanderLust !!!");
      res.redirect("/listings");
    });
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/signup");
  }
};

module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

module.exports.login = async (req, res) => {
  req.flash("success", "Welcome back to Wanderlust !!!");
  let redirectUrl = res.locals.redirectUrl || "/listings"; // home page se login karu to saveRedirectUrl (res.locals.redirectUrl)may undefined ayega so "page Not found error thats why condition"
  res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
  });
  req.flash("success", "You have been logged out !");
  res.redirect("/listings");
};
