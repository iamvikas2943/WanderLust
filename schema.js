const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    location: Joi.string().required(),
    country: Joi.string().required(),
    price: Joi.number().required(),
    image: Joi.string().allow("", null),
    category: Joi.string()
      .valid(
        "trending",
        "rooms",
        "iconic-cities",
        "castles",
        "camping",
        "farms",
        "arctic",
        "domes",
        "boats",
      )
      .required(),
  }).required(),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    comment: Joi.string().required(),
    rating: Joi.number().required().min(1).max(5),
  }).required(),
});

//ye Joi ka validation wala code hai,jo routes/listing.js may hai,issey as a middleware use kiya hai ,so it protects whatever data comes from user on listing routes
// const validateListing = (req, res, next) => {
//   let { error } = listingSchema.validate(req.body);
//   if (error) {
//     let errMsg = error.details.map((el) => el.message).join(",");
//     throw new ExpressError(404, errMsg);
//   } else {
//     next();
//   }
// };
