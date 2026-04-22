const mongoose = require("mongoose");
const Review = require("./review"); //for "reference(ref)" purpose ( VVV IMP )
const { type } = require("../schema");
const listingSchema = new mongoose.Schema({
   title: {
      type: String,
      required: true
   },
   description: {
      type: String
   },
   image: {
      type: String,   
      set: (v) =>
         v === ""
           ? "https://images.unsplash.com/photo-1518684079-3c830dcef090?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8ZHViYWl8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60"
           : v,
      default:"'https://images.unsplash.com/photo-1518684079-3c830dcef090?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8ZHViYWl8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=800&q=60",  
   },
   price: {
      type: Number
   },
   location: {
      type: String
   },
   country: {
      type: String
   },
   reviews: [
      {
         type: mongoose.Schema.Types.ObjectId,
         ref: "Review",
      },
   ],

   owner:{
      type: mongoose.Schema.Types.ObjectId,
      ref:"User",
   }

});

//middleware to delete all reviews if listing is deleted (VVV IMP)
listingSchema.post("findOneAndDelete",async(listing)=>{
   if(listing.reviews.length){
    await Review.deleteMany({_id:{$in:listing.reviews}});
   }
});

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;