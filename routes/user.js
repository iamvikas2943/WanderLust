const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");

const userController = require("../controllers/users.js");

router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(wrapAsync(userController.signup)); //signup kara k db may user ko save kara k auto login kara dega

router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true, //to view failure flash message
    }),
    userController.login, //issey actually login nhi bolna chhaiye kyu actua login toh passport middleware kr rha hai,ye callback toh login k baad work krta hai
  );

/*Here the passport.authenticate is used as a middleware when it is satisfied then only the callback is executed ,so the middleware is 
passport.authenticate("Strategy",{ failureRedirect:"/" })  */
/*saveRedirectUrl runs first and saves the requested url by the user who is not ;logged in then ,passport.authenticate refreshses session and we have its value in re.locals ,so we redirect uswer thre */

router.get("/logout", userController.logout);

module.exports = router;

/*
Login Route using passport.authenticate("local")

- Handles POST request from login form.
- "local" strategy checks username and password from database.
- If authentication fails:
    → Redirects user back to /login
    → Shows error message using flash
- If authentication succeeds:
    → Creates user session
    → Stores user info in req.user
    → Executes next middleware
    → Shows success message and redirects to another page

Passport automatically manages credential verification and session handling.
*/
