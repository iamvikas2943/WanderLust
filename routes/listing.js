const express = require("express");
const router = express.Router(); //returns a router object in which we seggrgate all the routes
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggeIn, isOwner, validateListing } = require("../middleware.js");
const listingController = require("../controllers/listings.js");

/*Multer package is used for parsing multipart/form-(file uploading forms) */
const multer = require("multer");
//const upload = multer({ dest: "uploads/" }); //initializes multer and adds image to a location
const { storage } = require("../cloudConfig.js"); //create kiya hua storage require kiya
const upload = multer({ storage }); //initializes multer and adds image to a clodinary platform location

/*router.route() is used to decrease the code by merging same routes code */
router
  .route("/")
  .get(wrapAsync(listingController.index)) /*Index Route */
  .post(
    /*CREATE ROUTE post*/
    isLoggeIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing),
  );
// .post(upload.single("listing[image]"), (req, res) => {
//   /* upload.single("avatar") it is middleaware of multer ,it means upload a single file from field named listing[image] */
//   /*also like req.body we have req.file here which prints info about file */
//   /*req.file has inside path key which has image URL ,this url is added bydefault by multer-storage-cloudinary package */
//   res.send(req.file);
// });

/* 
WrapAsync hum iss liye use krte hai kyuki , async functions k andar error directly throw nhi hote {lekin aise hote hai, next( new ExpressError(404, "Page Not Found !!!")) by passing error inside next } ,toh iska matlab error handling middleware bhi nhi catch kr sakta ,instead of wrapAsync we can use try-carch ,but baar baar har jagah try catch likhna padega .so isliye hum wrapasync k andar ek baar hi catch ka code likhte hai aur wahi har jagah use kr lete hai ,
*/

/*CREATE ROUTE */
router.get("/new", isLoggeIn, listingController.renderNewForm);

router
  .route("/:id")
  .get(wrapAsync(listingController.showListing)) /* SHOW ROUTE */
  .patch(
    /*Edit routes patch*/
    isLoggeIn,
    isOwner,
    upload.single(
      "listing[image]",
    ) /*middleware-multer humari images ko parse karega then clodinary pay save hogi image then uske baad validate listing */,
    validateListing,
    wrapAsync(listingController.updateListing),
  )
  .delete(
    /*DELETE ROUTE */
    isLoggeIn,
    isOwner,
    wrapAsync(listingController.destroyListing),
  );

/*Edit routes */
router.get(
  "/:id/edit",
  isLoggeIn,
  isOwner,
  wrapAsync(listingController.renderEditForm),
);

module.exports = router;

/*How file is extracted and parse ,hoe we get req.file*
reads multipart/form-data
Looks for one file in field "image"
extracts the uploaded file
saves it to disk (uploads/)
creates an object describing the file
Attaches it to req.file
*/
