const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary"); //connects Multer (file upload middleware) to Cloudinary

/*config means jodna- You are connecting your backend to your Cloudinary account. */
/*The names inside config are by default should be same */
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

/*You are telling Multer: “When a user uploads a file, send it to Cloudinary.” */
/*nice hum ek tarahse storage bna rhe hai on clodinary platform */
const storage = new CloudinaryStorage({
  cloudinary: cloudinary, //Use the Cloudinary connection we just configured
  params: {
    folder: "wanderlust_DEV", //All uploaded images will go inside this folder in Cloudinary
    allowedFormats: ["png", "jpg", "jpeg"],
  },
});

module.exports = {
  cloudinary,
  storage,
};
