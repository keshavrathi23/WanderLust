const Listing = require("../models/listing.js");

module.exports.printAllListings = async (req, res) => {
    const listing = await Listing.find({}); //  'Model.find' to get 'whole data' of the model or collection
    res.locals.addListMsg = req.flash("listAdded");
   // console.log(res.locals.addListMsg);
    res.locals.deleteListMsg = req.flash("listDeleted");
    res.locals.loginSuccessMsg = req.flash("loginSuccess");
    res.locals.logoutSuccessMsg = req.flash("success");
    res.locals.errorMsg = req.flash("error");
    res.render("./listings/index.ejs", { listing });
}

module.exports.showEachListing = async (req, res) => {
    let { id } = req.params;
    const clickedList = await Listing.findById(id)
    .populate({
        path:"reviews",
        populate:{
            path:"author",
        }
    })
    .populate("owner"); //VVV IMP
    res.locals.udpateMsg = req.flash("listUpdated");
    res.locals.reviewAddMag = req.flash("addReview");
    res.locals.reviewDeleteMsg = req.flash("deleteReview");
    res.locals.error = req.flash("error");
    res.render("./listings/show.ejs", { clickedList });
}

module.exports.renderPageToCreateListing = (req, res) => {
    //console.log(req.user); // VVVIMP req.user stores info of loggined in user and if it is undefined the
    // user is not logged in
    
    res.render("./listings/new.ejs");
}

module.exports.createListing = async (req, res) => {
    let { title, description, image, price, location, country } = req.body;

    // let {error} = listingSchema.validate(req.body);//ki req ki body se jo info aa rhi hai 
    // // woh joi ke schema ke hisaab se hai ya nhi
    // console.log(result);

    // if (error) { //if error exist in joi i.e. joi ke schema ke hisaab se nhi hai toh throw error
    //     console.log(error)
    //     throw new ExpressError(400, error.message);
    // }else{  
    //     next();
    // }

    const newList = new Listing({
        title: title,
        description: description,
        image: image,
        price: price,
        location: location,
        country: country
    });

    newList.owner = req.user._id;//stores current user's id in listing's owner
    // so that while creating new listing current user ki id access ho and uss ki info bhi (VVV IMP)
    
    await newList.save()
        .then(() => {
            console.log("newList Saved")
        })
        .catch((err) => {
            console.log(err);
        });
    req.flash("listAdded","New Listing Added!");
    res.redirect("/listings");
}

module.exports.editListing = async (req, res) => {
    let { id } = req.params;
    const list = await Listing.findById(id);
    res.render("./listings/edit.ejs", { list });
}

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let { title, description, image, price, location, country } = req.body;
    await Listing.findByIdAndUpdate(id, {
        //"id" iss id ko find karo and second parameter se update karo
        title: title,
        description: description,
        image: image,
        price: price,
        location: location,
        country: country
    });
    req.flash("listUpdated","Listing Updated!");
    res.redirect(`/listings/show/${id}`);
}

module.exports.deleteListing = async (req, res) => {
    let { id } = req.params;
    const deletedList = await Listing.findByIdAndDelete(id);
    console.log("Deleted list is:", deletedList);
    req.flash("listDeleted","Listing Deleted");
    res.redirect("/listings");
}

