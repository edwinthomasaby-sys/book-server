
const books =require('../model/bookModel')
const stripe = require('stripe')(process.env.STRIPE_SK);
const { GoogleGenerativeAI}=require('@google/generative-ai')


//addBookController
exports.addBookController=async(req,res)=>{
    console.log("inside add book controller");
    //get book details from req body

    const {title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category} =req.body
    const uploadImages= req.files.map(item=>item.filename)
    const sellerMail  = req.payload
    console.log(title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category,uploadImages,sellerMail);
    
    try{
        // find existing book
        const existingBook=await books.findOne({title,sellerMail})
        if(existingBook){
            //if book found-operation denied
            res.status(409).json("book already exist ... operation failed")
        }else{
            //add book to db
            const newBook= await books.create({
                title,author,pages,imageURL,price,discountPrice,abstract,publisher,isbn,language,category,uploadImages,sellerMail

            })
            res.status(201).json(newBook)
        }
    }catch(err){
        res.status(405).json("error")
    }
}


//get HomeBooks controller

exports.getHomebooksController = async (req,res)=>{
    console.log("inside home books controller");

    const homeBooks= await books.find().sort({_id:-1}).limit(4)
    res.status(200).json(homeBooks)
    
}


//getBooksPageController

exports.getBooksPageController = async (req,res)=>{
    console.log("inside set BooksPage Controller");

    const loginUserMail= req.payload
    const searchKey=req.query.search
    const allBooks= await books.find({sellerMail:{$ne:loginUserMail},title:{$regex:searchKey,$options:"i"}})
    res.status(200).json(allBooks)
}

//get userUpload controller
exports.userUploadController=async(req,res)=>{
    console.log("inside get userUpload  books controller");
    const loginUserMail= req.payload
    const uploadBooks=await books.find({sellerMail:loginUserMail})
    res.status(200).json(uploadBooks)
    
}


//get userBought books controller

exports.userBoughtController=async(req,res)=>{
    console.log("inside grt userBought books controller");
    const loginUserMail=req.payload
    const userPurchasedBooks=await books.find({buyerMail:loginUserMail})
    res.status(200).json(userPurchasedBooks)
    
}


// removeUserBooksController

exports.removeUserBooksController=async(req,res)=>{
        console.log("inside grt remove User Books Controller");
        const loginUserMail=req.payload
        const {id}=req.params
        const removeBooks=await books.findByIdAndDelete({_id:id})
        res.status(200).json(removeBooks)

}



// get single book controller
exports.getSingleBookController = async (req, res) => {

    const { id } = req.params

    try {
        const singleBook = await books.findById(id)

        if (!singleBook) {
            return res.status(404).json("Book not found")
        }

        res.status(200).json(singleBook)

    } catch (err) {
        res.status(500).json(err)
    }
}



//getAllBooksController

exports.getAllBooksController=async(req,res)=>{
    console.log("inside get All Books Controller");
    const allBooks=await books.find()
    res.status(200).json(allBooks)
    
}


//updateBookStatusController
exports.updateBookStatusController =async(req,res) =>{
    console.log("Inside update BookStatus Controller ");
    const { id } =req.params
    const updateBooks = await books.findById({_id:id})
    updateBooks.status='approved'
    await updateBooks.save()
    res.status(200).json(updateBooks)
    
}



//bookPaymentController
exports.bookPaymentController=async(req,res)=>{
    console.log("inside book PaymentController");
    const buyerMail=req.payload
    const {id}=req.params
    const bookDetail=await books.findById({_id:id})
    bookDetail.status='sold'
    bookDetail.buyerMail=buyerMail
    


//checkout session

const line_items=[{
    price_data:{
        currency: 'usd',
        product_data: {
            name: bookDetail.title,
            // description: `${bookDetail.author},${bookDetail.publisher}`,
            // images: bookDetail.uploadImages,
            // metadata:{
            //     title: bookDetail.title,author: bookDetail.author,price: bookDetail.discountPrice
            // }
        },
        unit_amount:Math.round( bookDetail.discountPrice*100)

    },
    quantity:1
}]


const session = await stripe.checkout.sessions.create({
  success_url: 'https://book-app-pi-seven.vercel.app/payment-success',
  cancel_url:'https://book-app-pi-seven.vercel.app/payment-failed',
  line_items,
  mode: 'payment',
  payment_method_types:['card']
});
session.url && await bookDetail.save()
res.status(200).json({checkOut:session.url})
} 




//get book details using gemini api
exports.generateBookAIController=async(req,res)=>{
    console.log("inside generate BooksAI Controlller");
    const genAI= new GoogleGenerativeAI(process.env.GEMINI_AI)

    const {title}=req.body

    const model= genAI.getGenerativeModel({
        model:"gemini-3.5-flash"
    })
    
    const result= await model.generateContent(`give me a short abstract of the book ${title}`)
    console.log(result.response);
    const reply=result.response
    res.status(200).json({
        success:true,
        user:title,
        //reply
        content : reply.candidates[0].content.parts[0].text
    })
    
}