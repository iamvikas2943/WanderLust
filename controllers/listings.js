const Listing = require("../models/listings");

/*Mapbox requiring code - from mapBox SDK github doc */
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding"); //Geocoding service ko equire kiya
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken }); //idhar geocoding serviuce ko start kr diya by passing our access token,then geoCodingClient humey kuch kaam kr k dega

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
  /* if (!req.isAuthenticated()) {
    req.flash("error", "You must be logged in to create listing");
    res.redirect("/login");
  }*/
  /*-> toh uppar may ye chahta hu ki create form render hone se pehle me check kru user logged hai yaa nhi ,bina login k user access nhi kr sakta is liye isAuthenticated() use kiya hai .
  ->But phir ek problem aayegi baar baar har route may likhna hoga ,so better make it as a middleware and use everywhere,thats why isLoggedIn is used to validate each route ,
  */
  res.render("listings/new.ejs");
};

/*GEOCODING INFO:
  we want to do forward geocoding ,so for this we need string and then convert it to co-ordinates,thats why in createLiating we will take location value and find its coordinate
*/
module.exports.createListing = async (req, res) => {
  // if (!req.body.listing) {
  //   throw new ExpressError(400, "Send Valid Data for listing");
  // }wrapAsync k anadar likha hai code for callong next error handling middleware
  //const { title, description, price, location, country } = req.body;
  let response = await geocodingClient //returns a response inside that somewhere we have coordinates
    .forwardGeocode({
      query: req.body.listing.location,
      limit: 1, //how many related locations i want
    })
    .send();

  let url = req.file.path;
  let filename = req.file.filename;

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id; //listing k saath uske owner ka bhi naam associate ho ,req.user has info about user id,username etc,so form there we get current user info
  newListing.image = { url, filename };

  newListing.geometry = response.body.features[0].geometry;

  let savedListing = await newListing.save();
  console.log(savedListing);
  req.flash("success", "New Listing Created !");
  res.redirect("/listings");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } }) //review k andar k author ko kholne k liye
    .populate(
      "owner",
    ); /*Populate chaining ,review bhi khol diya and owner bhi */
  //console.log(listing);
  if (!listing) {
    req.flash("error", "Oops! Listing doesn't exist");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
};

module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Oops! Listing doesn't exist");
    return res.redirect("/listings");
  }

  /*we are trying to display low quality image on edit form ,we use here clodinary api and replace /upload from link with /upload/h_300,w_250*/
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250"); //replacing clodinary link to reduce quality,its in clodinary docs
  res.render("listings/edit.ejs", { listing, originalImageUrl }); //passing low quality image to edit form
};

module.exports.updateListing = async (req, res) => {
  // if (!req.body.listing) {
  //   throw new ExpressError(400, "Send Valid Data for listing");
  // } wrapAsync k anadar likha hai code for callong next error handling middleware
  let { id } = req.params;
  // let { id } = req.params; // isOwner Middleware
  // let listing = await Listing.findById(id);
  // if (!listing.owner._id.equals(res.locals.currUser._id)) {
  //   req.flash("error","You dont have permisiion to edit or delete");
  //   return res.redirect(`/listings/${id}`);
  // }
  let newListing = req.body.listing;
  // await Listing.findByIdAndUpdate(id, {...req.body.listing}) - anpther way to remove data
  let listing = await Listing.findByIdAndUpdate(id, newListing, {
    new: true,
    runValidators: true,
  });
  /*Uppar req.body ki chije update hongi,but req.file may ka photo nhi usse hum baad me alagse add karenge through listing variable */

  /*yaha hum image add kr rhe hai from req.file */
  if (typeof req.file !== "undefined") {
    /*first check req.file exist and is not undefined ,then only update */
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save(); //yaha hum waps save kara rhe hai
  }

  req.flash("success", "Listing Updated !");
  console.log("Flash just set");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndDelete(id);
  if (!listing) {
    req.flash("error", "Oops! Listing doesn't exist");
    return res.redirect("/listings");
  }
  req.flash("success", "Listing Deleted Successfully !");
  console.log("Flash just set");
  res.redirect("/listings");
};
