const Listing = require("./models/listings.js");
const Review = require("./models/review.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema } = require("./schema.js");
const { reviewSchema } = require("./schema.js");

//To protect Routes
module.exports.isLoggeIn = (req, res, next) => {
  //console.log(req.user);
  if (!req.isAuthenticated()) {
      if (req.method === "GET") {
      req.session.redirectUrl = req.originalUrl;//if a user is not logged in save its requestedUrl & serve it after login
    }
    req.flash("error", "You must be logged in first");
    return res.redirect("/login");
  }
  next();
};
/*req.user has all info about user ,
if req.user is undefined -> no user logged in,
if req.user has some object {username:,password,id} -> User is logged in .
so we can also use this info to show user signup,login,logout button accordingly,
to use req.user in condition of if - else we cant directly use in ejs ,we should use res.locals for this 
also req.isAuthenticated somehow uses req.user info to authenticate a user wheteher he is logged in or not  */

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl; // here we are saving because passport.authenticate() refreshses the session data
  }
  next();
};
/*If a user who is not logged in tries to access a protected route (for example, the create route), we don’t allow access. Instead, we save the URL they were trying to visit using req.originalUrl in req.session.Later, after they log in, we want to redirect them back to that same page.
The problem is: inside the /login POST route, passport.authenticate() refreshes the session, so the saved req.session.originalUrl gets lost.
To solve this, we use a middleware called saveRedirectUrl before passport.authenticate(). This middleware stores the original URL in res.locals. Since res.locals is available during the same request cycle, we can access it after authentication and redirect the user to their originally requested URL.

So the flow becomes:

User tries to access a protected route.

We save req.originalUrl.

User logs in.

Middleware saves the URL in res.locals.

After successful authentication, we redirect the user to their original requested page.

This way, the user gets redirected back to where they wanted to go after logging in.*/

module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing.owner._id.equals(res.locals.currUser._id)) {
    req.flash("error", "You dont have permisiion to edit or delete");
    return res.redirect(`/listings/${id}`);
  }

  next();
};
/*If loggedin user is owner of post can delete or edit the post */

module.exports.isReviewAuthor = async (req, res, next) => {
  let { id, reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if (!review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not Author of Review");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

//ye Joi ka validation wala code hai
module.exports.validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(404, errMsg);
  } else {
    next();
  }
};

//Joi code for validating review schema
module.exports.validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(404, errMsg);
  } else {
    next();
  }
};
