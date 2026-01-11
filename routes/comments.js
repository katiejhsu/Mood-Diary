import express from "express";

const router = express.Router();

router.post("/comment", async (req, res) => {
  try {
    const { userID, postID, comment } = req.body;

    if (!comment || !postID) {
        return res.status(400).json({
          status: "error",
          error: "Comment and postID are required in request body",
        });
      }

    const User = req.models.User;
    const Post = req.models.Post;
    const Comment = req.models.Comment;

    // Look up the user to get their username
    const user = await User.findById(userID);
    if (!user) {
      return res.status(404).json({ status: "error", error: "User not found" });
    }

    // Look up the post
    const post = await Post.findById(postID);
    if (!post) {
      return res.status(404).json({ status: "error", error: "Post not found" });
    }

    // Create new comment document
    const commentDoc = new Comment({
      username: user.username,
      comment: comment,
      post: post.postID,
      created_date: new Date()
    });

    await commentDoc.save();

    await commentDoc.save();
  
    return res.json({ status: "success" });
  } catch (error) {
    console.error("POST comments error:", error);
    return res
      .status(500)
      .json({ status: "error", error: String(error) });
  }
});

export default router;