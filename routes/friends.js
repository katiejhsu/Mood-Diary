import express from 'express';
import mongoose from 'mongoose';
const router = express.Router();

// Friends route handlers and endpoints 
// View the list of confirmed friends
router.get('/list', async (req, res) => {
  try {
    if (!req.session || !req.session.isAuthenticated) {
      return res.status(401).json({
        status: "error",
        error: "not logged in"
      });
    }

    const userId = req.session.user._id;
    
    const user = await req.models.User.findById(userId).populate('friendsID', 'username');
    
    if (!user) {
      return res.status(404).json({
        status: "error",
        error: "User not found"
      });
    }

    res.json({
      status: "success",
      friends: user.friendsID
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: "error",
      error: error.message || error
    });
  }
});

// View pending friend requests (received)
router.get('/requests', async (req, res) => {
  try {
    if (!req.session || !req.session.isAuthenticated) {
      return res.status(401).json({
        status: "error",
        error: "not logged in"
      });
    }

    const userId = req.session.user._id;
    
    const user = await req.models.User.findById(userId)
      .populate('friendRequestReceived', 'username');
    
    if (!user) {
      return res.status(404).json({
        status: "error",
        error: "User not found"
      });
    }

    console.log('User found:', user); // Debug log
    console.log('Friend requests received:', user.friendRequestReceived); // Debug log

    res.json({
      status: "success",
      requests: user.friendRequestReceived
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: "error",
      error: error.message || error
    });
  }
});

// View sent friend requests
router.get('/sent', async (req, res) => {
  try {
    if (!req.session || !req.session.isAuthenticated) {
      return res.status(401).json({
        status: "error",
        error: "not logged in"
      });
    }

    const userId = req.session.user._id;
    
    const user = await req.models.User.findById(userId)
      .populate('friendRequestSent', 'username');
    
    if (!user) {
      return res.status(404).json({
        status: "error",
        error: "User not found"
      });
    }

    res.json({
      status: "success",
      sentRequests: user.friendRequestSent
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: "error",
      error: error.message || error
    });
  }
});

// Send a friend request
router.post('/request', async (req, res) => {
  try {
    if (!req.session || !req.session.isAuthenticated) {
      return res.status(401).json({
        status: "error",
        error: "not logged in"
      });
    }

    const { targetUserId } = req.body;
    const currentUserId = req.session.user._id;

    if (!targetUserId) {
      return res.status(400).json({
        status: "error",
        error: "targetUserId is required"
      });
    }

    // Can't friend yourself
    if (currentUserId.toString() === targetUserId.toString()) {
      return res.status(400).json({
        status: "error",
        error: "Cannot send friend request to yourself"
      });
    }

    const currentUser = await req.models.User.findById(currentUserId);
    const targetUser = await req.models.User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({
        status: "error",
        error: "Target user not found"
      });
    }

    // Check if already friends
    if (currentUser.friendsID.includes(targetUserId)) {
      return res.status(400).json({
        status: "error",
        error: "Already friends with this user"
      });
    }

    // Check if request already sent
    if (currentUser.friendRequestSent.includes(targetUserId)) {
      return res.status(400).json({
        status: "error",
        error: "Friend request already sent"
      });
    }

    if (currentUser.friendRequestReceived.includes(targetUserId)) {
      return res.status(400).json({
        status: "error",
        error: "This user has already sent you a friend request. Use /friends/accept instead."
      });
    }

    currentUser.friendRequestSent.push(targetUserId);
    await currentUser.save();

    targetUser.friendRequestReceived.push(currentUserId);
    await targetUser.save();

    res.json({ status: "success" });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: "error",
      error: error.message || error
    });
  }
});

// Accept a friend request
router.post('/accept', async (req, res) => {
  try {
    if (!req.session || !req.session.isAuthenticated) {
      return res.status(401).json({
        status: "error",
        error: "not logged in"
      });
    }

    const { requesterId } = req.body;
    const currentUserId = req.session.user._id;

    if (!requesterId) {
      return res.status(400).json({
        status: "error",
        error: "requesterId is required"
      });
    }

    const currentUser = await req.models.User.findById(currentUserId);
    const requester = await req.models.User.findById(requesterId);

    if (!requester) {
      return res.status(404).json({
        status: "error",
        error: "Requester not found"
      });
    }

    // Check if there's actually a pending request
    if (!currentUser.friendRequestReceived.includes(requesterId)) {
      return res.status(400).json({
        status: "error",
        error: "No pending friend request from this user"
      });
    }

    currentUser.friendRequestReceived = currentUser.friendRequestReceived.filter(
      id => id.toString() !== requesterId.toString()
    );
    // Add
    currentUser.friendsID.push(requesterId);
    await currentUser.save();

    requester.friendRequestSent = requester.friendRequestSent.filter(
      id => id.toString() !== currentUserId.toString()
    );

    requester.friendsID.push(currentUserId);
    await requester.save();

    res.json({ status: "success" });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: "error",
      error: error.message || error
    });
  }
});

// Reject a friend request
router.post('/reject', async (req, res) => {
  try {
    if (!req.session || !req.session.isAuthenticated) {
      return res.status(401).json({
        status: "error",
        error: "not logged in"
      });
    }

    const { requesterId } = req.body;
    const currentUserId = req.session.user._id;

    if (!requesterId) {
      return res.status(400).json({
        status: "error",
        error: "requesterId is required"
      });
    }

    const currentUser = await req.models.User.findById(currentUserId);
    const requester = await req.models.User.findById(requesterId);

    if (!requester) {
      return res.status(404).json({
        status: "error",
        error: "Requester not found"
      });
    }

    if (!currentUser.friendRequestReceived.includes(requesterId)) {
      return res.status(400).json({
        status: "error",
        error: "No pending friend request from this user"
      });
    }

    currentUser.friendRequestReceived = currentUser.friendRequestReceived.filter(
      id => id.toString() !== requesterId.toString()
    );
    await currentUser.save();

    requester.friendRequestSent = requester.friendRequestSent.filter(
      id => id.toString() !== currentUserId.toString()
    );
    await requester.save();

    res.json({ status: "success" });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: "error",
      error: error.message || error
    });
  }
});

// Remove a friend
router.delete('/remove', async (req, res) => {
  try {
    if (!req.session || !req.session.isAuthenticated) {
      return res.status(401).json({
        status: "error",
        error: "not logged in"
      });
    }

    const { friendId } = req.body;
    const currentUserId = req.session.user._id;

    if (!friendId) {
      return res.status(400).json({
        status: "error",
        error: "friendId is required"
      });
    }

    const currentUser = await req.models.User.findById(currentUserId);
    const friend = await req.models.User.findById(friendId);

    if (!friend) {
      return res.status(404).json({
        status: "error",
        error: "Friend not found"
      });
    }

    if (!currentUser.friendsID.includes(friendId)) {
      return res.status(400).json({
        status: "error",
        error: "Not friends with this user"
      });
    }

    currentUser.friendsID = currentUser.friendsID.filter(
      id => id.toString() !== friendId.toString()
    );
    await currentUser.save();

    friend.friendsID = friend.friendsID.filter(
      id => id.toString() !== currentUserId.toString()
    );
    await friend.save();

    res.json({ status: "success" });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: "error",
      error: error.message || error
    });
  }
});

export default router;