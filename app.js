if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
}

// console.log(process.env.SECRET);

const express = require("express");
const mongoose = require("mongoose");
var methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const path = require("path");
const ExpressError = require("./utils/ExpressError.js");
var session = require("express-session");
const MongoStore = require("connect-mongo").default; // better than MemoryStore which is lovcal
const flash = require("connect-flash");
//passport requiring
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const app = express();

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const PORT = 3000;

const dbUrl = process.env.ATLASDB_URL;

const Listing = require("./models/listings.js");

main()
  .then(() => console.log("Db connescted successfulyy"))
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(dbUrl);
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(methodOverride("_method"));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "/public")));
app.engine("ejs", ejsMate);

/*MongoStore Code */
const store = new MongoStore({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.log("Error in Mongo Session Store", err);
}); // to print any mongoStore error

/*Sessions Code */
const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    // expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};
/*Above earlier i didnt defined store ,so it added session directly to MemoryStore ,but now we have added store so it will save in mongostore */

app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use(session(sessionOptions)); //“For every incoming request, create or load a session and attach it to req.session.”
app.use(flash()); // humesha sessions k naad and routes se pehle

//passport code
app.use(passport.initialize()); //initializes passport and adds methods to req (like req.login(), req.logout(), req.isAuthenticated()).
app.use(passport.session()); // Adds req.user by loading the logged-in user from the session on every request.
passport.use(new LocalStrategy(User.authenticate())); //Adds a username/password authentication strategy to Passport.
passport.serializeUser(User.serializeUser()); //Adds logic to store the user’s ID inside the session.
passport.deserializeUser(User.deserializeUser()); //Tells Passport how to retrieve the full user object from the stored session data

app.use((req, res, next) => {
  res.locals.success = req.flash("success"); // wapas return atey time flash value set kr deta hai
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user; // to use in navbar.ejs to set logic of showing signup,logout,login {if user doesnt exist its value is undefined}
  /*req.user ----> {
                      _id: "...",
                      username: "john",
                      hash: "...",
                      salt: "..."
                    } 
  req.user ->has data (object) ->iska matlab user is logged in
  req.user ->No data(Undefined) - > iska matlab user is loggedout
*/
  next();
});

//add user in db when it registers
// app.get("/demoUser", async (req, res) => {
//   let fakeUser1 = new User({
//     email: "abc@gmail.com",
//     username: "viikas@123492",
//   });

//   let registeredUser = await User.register(fakeUser1, "123456");
//   //db may automatically save kara dega User ,register automatically check whether a user is unique or not ,it is asynchronous
//   res.send(registeredUser);
// });
app.get("/listings/search", async (req, res) => {
  let { q } = req.query;
  const listings = await Listing.find({ country: q });

  res.render("listings/index", { allListings: listings });
});

app.use("/listings", listingRouter);

app.use("/listings/:id/reviews", reviewRouter);

app.get("/listings/category/:category", async (req, res) => {
  let { category } = req.params;

  const listings = await Listing.find({ category: category });

  res.render("listings/index", { allListings: listings });
});

app.use("/", userRouter);
/*mergeparams is used to merge parent route with the child route
Mergeparams review.js may use isliye krna hai kyuki yahapar /listings/:id/reviews ,review ki id yahi tak ruk jaati hai aage nahi jaa pati aage jane k liye mergeparams :true likho  */

/*If no any routes matched then this will work  */
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found !!!"));
});
/*Error handling middleware */
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something Went Wrong !!" } = err;
  res.status(statusCode).render("error.ejs", { message });
  //res.status(statusCode).send(message);
});

app.listen(PORT, () => {
  console.log(`App is listening on port ${PORT}`);
});

// app.get("/testListing", async (req, res) => {
//   let sampleListing = new Listing({
//     title: "My new Villa",
//     description: "By the beach",
//     price: 1200,
//     location: "Mohali,Goa",
//     country: "India",
//   });

//   await sampleListing.save();
//   console.log("Saved sample to Db");
//   res.send("Successful testing data added");
// });

/* ===================== EXPRESS ERROR HANDLING NOTES =====================

1) How Express recognizes errors
   - Express handles errors ONLY when:
       a) an error is thrown in synchronous code, OR
       b) an error is passed explicitly using next(err)
   - All errors finally reach the global error handler:
       app.use((err, req, res, next) => { ... })


2) Synchronous route handlers
   - Throwing an error is enough
   - Express automatically catches it

   Example:
     app.get("/", (req, res) => {
       throw new ExpressError(404, "Page Not Found !!!");
     });


3) Asynchronous (async / await) route handlers
   - Errors thrown inside async functions become rejected Promises
   - Express (v4) does NOT catch rejected promises automatically
   - Therefore, async errors MUST be forwarded using next(err)

   ❌ Wrong (Express ignores rejected Promise):
     async (req, res) => {
       throw new ExpressError(404, "Page Not Found !!!");
     }

   ✅ Correct (manual forwarding):
     async (req, res, next) => {
       try {
         throw new ExpressError(404, "Page Not Found !!!");
       } catch (err) {
         next(err); // passing the SAME error object works
       }
     }


4) Important clarification about next(err)
   - You do NOT need to create the error again
   - If you already have an error object, just pass it
   - next(err) === next(new ExpressError(...)) (when err is already that)

   Example:
     catch (err) {
       next(err); // ✔ correct and preferred
     }


5) wrapAsync utility (BEST PRACTICE)
   - Avoids writing try/catch in every async route
   - Automatically forwards rejected promises to next(err)

   wrapAsync implementation:
     const wrapAsync = fn => (req, res, next) =>
       fn(req, res, next).catch(next);

   Usage:
     app.get("/", wrapAsync(async (req, res) => {
       throw new ExpressError(404, "Page Not Found !!!");
     });


6) Rules to remember (FINAL TAKEAWAY)
   - Sync route               → throw error
   - Async route (no wrapper) → next(err)
   - Async route (wrapAsync)  → throw error
   - Express ONLY handles errors passed to next(err)

========================================================================= */

/*
==============================
PASSPORT AUTHENTICATION NOTES
==============================

passport.initialize()
- Activates Passport in the Express app.
- Required before using any authentication.
- Without this, Passport will not work.

passport.session()
- Enables session-based authentication.
- Keeps the user logged in across multiple requests.
- Requires express-session to be set up first.

LocalStrategy
- Used for username + password login.
- Defines how login credentials are checked.
- User.authenticate() verifies username and password.
- authenticate() is provided by passport-local-mongoose.

serializeUser()
- Runs after successful login.
- Stores only the user ID inside the session.
- Prevents storing full user object in session.

deserializeUser()
- Runs on every request after login.
- Uses stored ID to fetch full user from database.
- Attaches user object to req.user.

Basic Flow:
Login → Credentials checked → User ID saved in session →
Next request → ID read → User loaded → Available as req.user
*/
