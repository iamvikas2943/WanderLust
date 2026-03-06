const mongoose = require("mongoose");
const Listing = require("../models/listings.js");
const initData = require("./data.js");

main()
  .then(() => console.log("Db connescted successfulyy"))
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

const initDb = async () => {
  await Listing.deleteMany({});
  initData.data = initData.data.map((obj) => ({...obj, owner: "69996839b4150c60d117d36c",}));
  await Listing.insertMany(initData.data);
  console.log("Data was initialized");
};

initDb();

/*initData.data ek array hai jisme multiple objects hai,toh may data may changes nhi kr sakta owner key-value daalne k liye soo,i will use map,map kya karega har ek object inside array k pass jayega and usse change karega to new object having its all keys(...obj),and also having a new key-value pair owner:xxxx */
