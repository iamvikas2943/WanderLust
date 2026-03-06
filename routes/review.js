const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");

const {
  validateReview,
  isLoggeIn,
  isReviewAuthor,
} = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");

/*Add Review  Route*/
router.post(
  "/",
  isLoggeIn,
  validateReview,
  wrapAsync(reviewController.createReview),
);

/*DELETE REVIEW ROUTE */
router.delete(
  "/:reviewId",
  isLoggeIn,
  isReviewAuthor,
  wrapAsync(reviewController.destroyReview),
);

module.exports = router;
