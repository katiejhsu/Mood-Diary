import mongoose from 'mongoose'

const models = {}
console.log("connecting to mongodb")

await mongoose.connect("mongodb+srv://twang85_db_user:Wtt20030805@cluster0.zsxnd7u.mongodb.net/moodboard")
console.log("successfully connected to mongodb!")

const userSchema = new mongoose.Schema({
    username: String,
    friendsID: [{
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User'}], // confirmed friends' user IDs
    friendRequestSent: [{
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User'}], // user IDs of sent friend requests
    friendRequestReceived: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'}], // user IDs of received friend requests
  });
  

models.User = mongoose.model('User', userSchema)

const postSchema = new mongoose.Schema({
    userID: mongoose.Schema.Types.ObjectId, // can also user microsoft username (which will be their email)
    phrase: String,
    color: String, // simple color string like "blue"
    likes: [String],
    created_date: Date,
});

models.Post = mongoose.model('Post', postSchema)

const commentSchema = new mongoose.Schema({
    username: String,
    comment: String,
    post: mongoose.Schema.Types.ObjectId,
    created_date: Date
})

models.Comment = mongoose.model('Comment', commentSchema)

console.log('mongoose models created')

export default models;