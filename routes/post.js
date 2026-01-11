import express from "express";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    // const { userID, username, phrase, color, dateInput } = req.body; 
    const Post = req.models.Post;

    // add authentication check here
    if (!req.session.user) {
        return res.status(401).json({ error: "Not logged in" });
    }

    const userID = req.session.user._id; // works with Mongoose user id

    const { phrase, color, dateInput } = req.body;    

    const newPost = new req.models.Post({
      userID,
      phrase: phrase || "",
      color: color,
      created_date: dateInput ? new Date(dateInput) : new Date(),
    });

    await newPost.save();

    return res.json({ status: "success" });
  } catch (err) {
    console.error("Error creating post:", err);
    return res.status(500).json({
      status: "error",
      error: "Failed to create post",
    });
  }
});

/* GET posts listing. */
router.get('/', async function (req, res, next) {
    try {
        if (!req.session.user) {
            return res.status(401).json({ error: "Not logged in" });
        }
    
        const Post = req.models.Post;
    
        const userID = req.session.user._id; 
    
        const start = req.query.start_date;
        const end = req.query.end_date;
    
        const query = { userID };
    
        if (start && end) {
            query.created_date = {
                $gte: new Date(start),
                $lte: new Date(end)
            };
        }
    
        const posts = await Post.find(query).sort({ created_date: 1 });
    
        res.json(posts.map(p => ({
            id: p._id,
            date: p.created_date,
            color: p.color,
            phrase: p.phrase,
        })));
    
    } catch (err) {
        console.error("Error retrieving posts:", err);
        res.status(500).json({ status: "error", error: err.message });
    }
});

// delete posts
router.delete('/', async function (req, res, next) {
    try {
        const Post = req.models.Post;
        const Comment = req.models.Comment;
    
        if (!req.session.user) {
            return res.status(401).json({ error: "Not logged in" });
        }
    
        const userID = req.session.user._id;
        const { postID } = req.body;
    
        const post = await Post.findOne({ _id: postID, userID });
    
        if (!post) {
            return res.status(403).json({ error: "Not authorized to delete this post" });
        }
    
        await Comment.deleteMany({ post: postID });
        await Post.deleteOne({ _id: postID });
    
        res.json({ status: "success" });

    } catch (err) {
        console.error("Delete error:", err);
        res.status(500).json({ status: "error", error: err.message });
    }
})
export default router;
