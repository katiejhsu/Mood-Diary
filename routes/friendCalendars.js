import express from 'express';
import models from '../models.js';

const router = express.Router();

// list all friends
router.get('/', async (req, res) => {
    if (!req.session.isAuthenticated) {
        return res.status(401).json({ error: 'Not logged in' });
    }

    const userId = req.session.user._id; 

    try {
        const user = await models.User.findById(userId).populate('friendsID', 'username');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ friends: user.friendsID });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// get my friends posts!
router.get('/:friendId/posts', async (req, res) => {
    if (!req.session.isAuthenticated) {
        return res.status(401).json({ error: 'Not logged in' });
    }

    const { friendId } = req.params;

    try {
        const posts = await models.Post.find({ userID: friendId }).sort({ created_date: 1 });
        
        const formattedPosts = posts.map(post => ({
            id: post._id,
            date: post.created_date,
            created_date: post.created_date,
            color: post.color,
            phrase: post.phrase,
        }));
        
        res.json(formattedPosts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;