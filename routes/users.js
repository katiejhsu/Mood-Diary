import express from 'express';
var router = express.Router();

/* GET users listing. */
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});

router.post("/register", async (req, res) => {
  const { username } = req.body;

  const newUser = new req.models.User({
    username: username,
    friendsID: [],
    friendRequestSent: [],
    friendRequestReceived: []
  });

  await newUser.save();

  res.json({
    status: "success",
    userID: newUser._id,
    username: newUser.username
  });
});

//friends search
router.get('/search', async (req, res) => {
  try {
    const { username } = req.query;
    
    if (!username) {
      return res.status(400).json({
        status: "error",
        error: "username is required"
      });
    }
    
    const user = await req.models.User.findOne({ username: username });
    
    if (!user) {
      return res.status(404).json({
        status: "error",
        error: "User not found"
      });
    }
    
    res.json({
      status: "success",
      userId: user._id,
      username: user.username
    });
    
  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: "error",
      error: error.message || error
    });
  }
});

router.get('/myIdentity', function(req, res, next) {
  if(req.session.isAuthenticated) {
    res.json({
      status: "loggedin",
      userInfo: {
        name: req.session.account.name,
        username: req.session.account.username
      }
    });
  } else {
    res.json({ status: "loggedout"})
  }
})

export default router;
